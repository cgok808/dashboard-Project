import { themeFrom } from "./wallpaper.js";

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

// Neither service needs an API key
export const loadWeather = async () => {
  const place = await getJson("https://get.geojs.io/v1/ip/geo.json");
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current:
      "temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset",
    temperature_unit: "fahrenheit",
    timeformat: "unixtime",
    timezone: "auto",
    forecast_days: "1",
  });
  const { current, daily } = await getJson(
    `https://api.open-meteo.com/v1/forecast?${params}`
  );
  return {
    name: place.city || place.region || "Local weather",
    code: current.weather_code,
    isDay: current.is_day === 1,
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    wind: current.wind_speed_10m, // km/h
    high: daily.temperature_2m_max[0],
    low: daily.temperature_2m_min[0],
    sunrise: daily.sunrise[0], // in seconds, like sunset
    sunset: daily.sunset[0],
  };
};

// WMO weather codes, as used by Open-Meteo: https://open-meteo.com/en/docs
export const getKind = (code) => {
  if (code === 0) return "clear";
  if (code <= 2) return "partly";
  if (code === 3) return "overcast";
  if (code <= 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  return "rain";
};

// How heavy the rain or snow is, from 0 to 1
const AMOUNTS = {
  51: 0.2, 53: 0.3, 55: 0.45, 56: 0.25, 57: 0.45, // drizzle
  61: 0.45, 63: 0.7, 65: 1, 66: 0.45, 67: 0.9, // rain
  71: 0.35, 73: 0.65, 75: 1, 77: 0.3, // snow
  80: 0.5, 81: 0.75, 82: 1, 85: 0.5, 86: 1, // showers
  95: 0.8, 96: 0.9, 99: 1, // thunderstorms
};

const CLOUDS = {
  clear: 0.05,
  partly: 0.5,
  overcast: 0.95,
  fog: 0.8,
  rain: 0.95,
  snow: 0.9,
  storm: 1,
};

// Each list is [top of the sky, horizon, lit cloud, shaded cloud]
const FAIR = {
  day: [[104, 172, 236], [226, 240, 250], [255, 255, 255], [205, 219, 238]],
  golden: [[112, 122, 190], [255, 176, 118], [255, 216, 190], [178, 134, 168]],
  night: [[7, 13, 34], [34, 50, 94], [66, 80, 118], [26, 34, 60]],
};
const DULL_NIGHT = [[15, 19, 31], [40, 48, 66], [56, 65, 86], [22, 27, 41]];
const PALETTES = {
  clear: FAIR,
  partly: FAIR,
  overcast: {
    day: [[162, 176, 191], [214, 221, 228], [226, 231, 237], [158, 170, 184]],
    night: DULL_NIGHT,
  },
  fog: {
    day: [[174, 185, 194], [212, 217, 221], [222, 227, 231], [176, 186, 195]],
    night: [[40, 46, 58], [78, 86, 101], [88, 97, 113], [46, 53, 66]],
  },
  rain: {
    day: [[74, 90, 108], [130, 146, 161], [122, 137, 152], [64, 78, 94]],
    night: DULL_NIGHT,
  },
  snow: {
    day: [[136, 155, 181], [204, 215, 228], [214, 223, 234], [146, 163, 188]],
    night: [[30, 38, 62], [76, 88, 118], [86, 98, 128], [38, 46, 72]],
  },
  storm: {
    day: [[46, 52, 72], [94, 102, 124], [98, 105, 127], [38, 42, 60]],
    night: [[12, 13, 26], [36, 38, 60], [54, 56, 82], [16, 17, 32]],
  },
};

const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const mixAll = (a, b, t) => a.map((color, i) => mix(color, b[i], t));
const smoothstep = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const DAY = 24 * 60 * 60;

// Where the sun is, and how much light it gives. Works on any day near the
// forecast's own, so the sky stays right if the page is left open.
export const getSun = ({ sunrise, sunset, isDay }, now) => {
  const length = sunset - sunrise;
  // Places near the poles can go without a sunrise or sunset
  if (!(length > 0 && length < DAY))
    return { daylight: isDay ? 1 : 0, golden: 0, progress: 0.3 };

  const elapsed = (((now - sunrise) % DAY) + DAY) % DAY;
  const isUp = elapsed <= length;
  // Minutes from the nearest sunrise or sunset, negative while the sun is down
  const minutes =
    (isUp
      ? Math.min(elapsed, length - elapsed)
      : -Math.min(elapsed - length, DAY - elapsed)) / 60;
  return {
    daylight: smoothstep(-40, 25, minutes),
    golden: Math.exp(-((minutes / 45) ** 2)),
    // Holds at the horizon while the sun fades out
    progress: isUp ? elapsed / length : elapsed - length < DAY - elapsed ? 1 : 0,
  };
};

// Skies to try out from the wallpaper menu, by weather code
export const PREVIEW_WEATHER = [
  [0, "Clear"],
  [2, "Partly cloudy"],
  [3, "Overcast"],
  [45, "Fog"],
  [51, "Light rain"],
  [65, "Heavy rain"],
  [71, "Light snow"],
  [75, "Heavy snow"],
  [95, "Thunderstorm"],
];

// Hours from now to the sunrise and sunset that give each time of day
const PREVIEW_SUN = {
  day: [-3, 7],
  sunset: [-10, 0.2],
  night: [-16, -6],
};

// Swaps in the chosen weather or time, and keeps the real one for the rest.
// Empty choices mean real; without real weather, only a chosen one can show.
export const applyPreview = (weather, { code, time }, now) => {
  if (!weather && code === "") return null;
  const result = { isDay: true, wind: 10, ...weather };
  if (code !== "") result.code = Number(code);
  if (time) {
    const [sunrise, sunset] = PREVIEW_SUN[time];
    result.sunrise = now + sunrise * 3600;
    result.sunset = now + sunset * 3600;
  }
  return result;
};

// Everything needed to draw the sky for the current weather
export const getSky = (weather, now = Date.now() / 1000) => {
  const kind = getKind(weather.code);
  const { daylight, golden, progress } = getSun(weather, now);
  const { day, night, golden: sunset } = PALETTES[kind];

  // Thick cloud only picks up a little of the sunset
  const lit = mixAll(day, sunset ?? FAIR.golden, golden * (sunset ? 1 : 0.2));
  const colors = mixAll(night, lit, daylight);
  const [top, horizon, cloudLit, cloudShade] = colors;

  const clouds = CLOUDS[kind];
  const amount = AMOUNTS[weather.code] ?? 0.5;
  const behindClock = mix(
    mix(top, horizon, 0.25),
    mix(cloudLit, cloudShade, 0.5),
    clouds * 0.6
  );

  return {
    colors,
    clouds,
    daylight,
    golden,
    sun: [0.12 + 0.76 * progress, 0.3 + 0.52 * Math.sin(Math.PI * progress)],
    fog: kind === "fog" ? 1 : kind === "rain" || kind === "snow" ? 0.25 : 0,
    rain: kind === "rain" || kind === "storm" ? amount : 0,
    snow: kind === "snow" ? amount : 0,
    lightning: kind === "storm",
    wind: Math.min(1, (weather.wind || 0) / 60),
    theme: themeFrom(top, behindClock),
  };
};
