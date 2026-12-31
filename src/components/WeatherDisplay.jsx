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
import { getKind } from "../utils/weather";
import { GlassCard } from "./GlassCard";

const getCondition = (code, isDay) =>
  ({
    clear: ["Clear", isDay ? PiSun : PiMoonStars],
    partly: ["Partly cloudy", isDay ? PiCloudSun : PiCloudMoon],
    overcast: ["Overcast", PiCloud],
    fog: ["Fog", PiCloudFog],
    storm: ["Thunderstorm", PiCloudLightning],
    snow: ["Snow", PiCloudSnow],
    rain: ["Rain", PiCloudRain],
  })[getKind(code)];

const PILL =
  "flex items-center gap-2 h-10 px-4 rounded-full min-w-0 whitespace-nowrap";

const WeatherDisplay = ({ weather, failed }) => {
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
