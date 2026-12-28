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

  const show = (custom) => {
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
    show(false);
    setPhoto(null);
    await deletePhoto();
  };

  return {
    photo,
    isOn: isOn && Boolean(photo),
    isWaiting: isOn && isLoading,
    error,
    show,
    choose,
    remove,
  };
};

export default useCustomWallpaper;
