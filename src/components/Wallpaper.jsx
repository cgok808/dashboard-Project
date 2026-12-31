import { useEffect, useMemo, useState } from "react";
import bgMorning from "../assets/pictures/morning.webp";
import bgDay from "../assets/pictures/day.webp";
import bgEvening from "../assets/pictures/evening.webp";
import bgNight from "../assets/pictures/night.webp";
import { applyPreview, getSky } from "../utils/weather";
import WeatherSky from "./WeatherSky";

const images = {
  morning: bgMorning,
  day: bgDay,
  evening: bgEvening,
  night: bgNight,
};

const getPeriodForHour = (hour) => {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour <= 20) return "evening";
  return "night";
};

const UPDATE_INTERVAL_MS = 1000;

const Wallpaper = ({ children, glass, custom, weather, preview }) => {
  const [period, setPeriod] = useState(() =>
    getPeriodForHour(new Date().getHours())
  );

  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60000));

  useEffect(() => {
    const updateBackground = () => {
      setPeriod(getPeriodForHour(new Date().getHours()));
      setMinute(Math.floor(Date.now() / 60000));
    };

    updateBackground();

    const interval = setInterval(updateBackground, UPDATE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // Until the weather arrives, or if it can't, the usual wallpaper shows
  const sky = useMemo(() => {
    const now = minute * 60;
    const shown = custom.isWeather && applyPreview(weather, preview, now);
    return shown ? getSky(shown, now) : null;
  }, [custom.isWeather, weather, preview, minute]);
  const image = custom.isOn ? custom.photo.url : images[period];

  return (
    <div
      data-period={period}
      data-glass={glass}
      data-custom={custom.isOn || undefined}
      data-weather={sky ? "" : undefined}
      className='wallpaper bg-cover bg-center'
      style={{
        ...(custom.isOn && custom.photo.theme),
        ...sky?.theme,
        // Nothing until a saved photo is ready, so the default never flashes
        backgroundImage: custom.isWaiting ? "none" : `url("${image}")`,
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: "auto",
      }}
    >
      {sky && <WeatherSky sky={sky} />}
      <div className='relative min-h-full w-full'>{children}</div>
    </div>
  );
};

export default Wallpaper;
