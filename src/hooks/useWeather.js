import { useEffect, useState } from "react";
import { loadWeather } from "../utils/weather";

const REFRESH_MS = 15 * 60 * 1000; // how often Open-Meteo has new conditions
const CHECK_MS = 60 * 1000;

const useWeather = () => {
  const [weather, setWeather] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;
    let lastTry = 0;

    const refresh = () => {
      if (document.hidden || Date.now() - lastTry < REFRESH_MS) return;
      lastTry = Date.now();
      loadWeather()
        .then((latest) => {
          if (ignore) return;
          setWeather(latest);
          setFailed(false);
        })
        .catch((err) => {
          console.error("Weather failed to load:", err);
          if (!ignore) setFailed(true);
        });
    };

    refresh();
    const interval = setInterval(refresh, CHECK_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      ignore = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return { weather, failed };
};

export default useWeather;
