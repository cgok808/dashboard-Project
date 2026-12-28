import { useEffect, useState } from "react";
import bgMorning from "../assets/pictures/morning.webp";
import bgDay from "../assets/pictures/day.webp";
import bgEvening from "../assets/pictures/evening.webp";
import bgNight from "../assets/pictures/night.webp";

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

const Wallpaper = ({ children, glass }) => {
  const [period, setPeriod] = useState(() =>
    getPeriodForHour(new Date().getHours())
  );

  useEffect(() => {
    const updateBackground = () => {
      setPeriod(getPeriodForHour(new Date().getHours()));
    };

    updateBackground();

    const interval = setInterval(updateBackground, UPDATE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      data-period={period}
      data-glass={glass}
      className='wallpaper bg-cover bg-center'
      style={{
        backgroundImage: `url(${images[period]})`,
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: "auto",
      }}
    >
      <div className='relative min-h-full w-full'>{children}</div>
    </div>
  );
};

export default Wallpaper;
