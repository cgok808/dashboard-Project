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

  if (failed) return <GlassCard>Weather unavailable</GlassCard>;
  if (!weather) return <GlassCard>Loading weather...</GlassCard>;

  const [condition, WeatherIcon] = getCondition(weather.code, weather.isDay);

  return (
    <GlassCard className='max-w-xs'>
      <div className='text-center mb-4'>
        <h3 className='text-lg font-semibold mb-2 pb-2 border-(color:--fg)/20 border-b-2'>
          {weather.name}
        </h3>
        <WeatherIcon
          role='img'
          aria-label={condition}
          className='mx-auto text-[4rem] text-(--accent)'
        />
        <p className='text-3xl font-bold'>{weather.temp}°F</p>
        <p className='text-sm mb-2'>Feels like {weather.feelsLike}°F</p>
      </div>

      <div className='text-center space-y-1'>
        <div>
          <strong>High:</strong> {weather.high}°F
        </div>
        <div>
          <strong>Low:</strong> {weather.low}°F
        </div>
      </div>
    </GlassCard>
  );
};

export default WeatherDisplay;
