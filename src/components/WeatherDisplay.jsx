import { useState, useEffect } from "react";
import {
  PiCloud,
  PiCloudFog,
  PiCloudLightning,
  PiCloudMoon,
  PiCloudRain,
  PiCloudSnow,
  PiCloudSun,
  PiMoonStars,
  PiSun,
} from "react-icons/pi";
import { GlassCard } from "./GlassCard";

// WMO weather codes, as used by Open-Meteo: https://open-meteo.com/en/docs
const getCondition = (code, isDay) => {
  if (code === 0) return ["Clear", isDay ? PiSun : PiMoonStars];
  if (code <= 2) return ["Partly cloudy", isDay ? PiCloudSun : PiCloudMoon];
  if (code === 3) return ["Overcast", PiCloud];
  if (code <= 48) return ["Fog", PiCloudFog];
  if (code >= 95) return ["Thunderstorm", PiCloudLightning];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return ["Snow", PiCloudSnow];
  return ["Rain", PiCloudRain];
};

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

// Neither service needs an API key
const loadWeather = async () => {
  const place = await getJson("https://get.geojs.io/v1/ip/geo.json");
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,is_day,weather_code",
    daily: "temperature_2m_max,temperature_2m_min",
    temperature_unit: "fahrenheit",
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
    high: daily.temperature_2m_max[0],
    low: daily.temperature_2m_min[0],
  };
};

const PILL =
  "flex items-center gap-2 h-10 px-4 rounded-full min-w-0 whitespace-nowrap";

const WeatherDisplay = () => {
  const [weather, setWeather] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadWeather()
      .then(setWeather)
      .catch((err) => {
        console.error("Weather failed to load:", err);
        setFailed(true);
      });
  }, []);

  if (!weather)
    return (
      <GlassCard className={PILL}>
        {failed ? "Weather unavailable" : "Loading weather..."}
      </GlassCard>
    );

  const [condition, WeatherIcon] = getCondition(weather.code, weather.isDay);

  return (
    <div className='relative flex flex-col items-start gap-2 min-w-0'>
      <GlassCard className={`${PILL} max-w-full`}>
        <WeatherIcon
          role='img'
          aria-label={condition}
          className='shrink-0 text-2xl'
        />
        <span className='truncate'>
          <span className='hidden sm:inline'>{condition} • </span>
          {weather.name}
        </span>
      </GlassCard>
      {/* Out of the flow on larger screens, so it doesn't push the clock down */}
      <GlassCard className={`${PILL} sm:absolute sm:top-full sm:mt-2`}>
        <strong>{Math.round(weather.temp)}°F</strong>
        <span className='hidden sm:inline text-sm text-(--fg)/90'>
          High {Math.round(weather.high)}° • Low {Math.round(weather.low)}°
          <span className='hidden lg:inline'>
            {" "}
            • Feels like {Math.round(weather.feelsLike)}°
          </span>
        </span>
      </GlassCard>
    </div>
  );
};

export default WeatherDisplay;
