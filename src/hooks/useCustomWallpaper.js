import { useEffect, useState } from "react";
import {
  deletePhoto,
  loadPhoto,
  preparePhoto,
  savePhoto,
} from "../utils/wallpaper";

const toWallpaper = ({ blob, theme }) => ({
  url: URL.createObjectURL(blob),
  theme,
});

const useCustomWallpaper = () => {
  const [photo, setPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOn, setIsOn] = useState(
    () => localStorage.getItem("wallpaper") === "custom"
  );
  // The live sky covers the wallpaper, so turning it off brings back your choice
  const [isWeather, setIsWeather] = useState(
    () => localStorage.getItem("weather-sky") === "on"
  );
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    loadPhoto()
      .then((saved) => {
        if (saved && !ignore) setPhoto(toWallpaper(saved));
      })
      .catch((err) => console.error("Saved photo failed to load:", err))
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Frees the old photo's memory when it is replaced or removed
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

  const showWeather = (on) => {
    setIsWeather(on);
    localStorage.setItem("weather-sky", on ? "on" : "off");
  };

  const show = (custom) => {
    showWeather(false);
    setIsOn(custom);
    localStorage.setItem("wallpaper", custom ? "custom" : "time");
  };

  const choose = async (file) => {
    setError("");
    try {
      const prepared = await preparePhoto(file);
      await savePhoto(prepared);
      setPhoto(toWallpaper(prepared));
      show(true);
    } catch (err) {
      console.error("Photo could not be used:", err);
      setError("That photo couldn't be used. Try a JPG or PNG.");
    }
  };

  const remove = async () => {
    setIsOn(false);
    localStorage.setItem("wallpaper", "time");
    setPhoto(null);
    await deletePhoto();
  };

  return {
    photo,
    isOn: isOn && Boolean(photo),
    isWaiting: isOn && isLoading,
    isWeather,
    error,
    show,
    showWeather,
    choose,
    remove,
  };
};

export default useCustomWallpaper;
