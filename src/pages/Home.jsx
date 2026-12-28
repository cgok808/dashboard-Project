import { useEffect, useState } from "react";
import Wallpaper from "../components/Wallpaper";
import TimeDisplay from "../components/TimeDisplay";
import AppsDisplay from "../components/AppsDisplay";
import WeatherDisplay from "../components/WeatherDisplay";
import SiteSearch from "../components/SiteSearch";
import GlassSwitch from "../components/GlassSwitch";
import WallpaperMenu from "../components/WallpaperMenu";
import useCustomWallpaper from "../hooks/useCustomWallpaper";

const DEFAULT_GLASS = "dark"; // "dark" or "white"

const getSavedGlass = () => {
  const saved = localStorage.getItem("glass");
  return saved === "dark" || saved === "white" ? saved : DEFAULT_GLASS;
};

const Home = () => {
  const [glass, setGlass] = useState(getSavedGlass);
  const wallpaper = useCustomWallpaper();

  useEffect(() => {
    localStorage.setItem("glass", glass);
  }, [glass]);

  return (
    <Wallpaper glass={glass} custom={wallpaper}>
      <div className='flex flex-col items-center min-h-dvh p-4 md:pb-8'>
        <div className='flex justify-between items-start gap-3 w-full'>
          <WeatherDisplay />
          <div className='flex gap-2 sm:gap-3 ml-auto'>
            <WallpaperMenu wallpaper={wallpaper} />
            <GlassSwitch glass={glass} onChange={setGlass} />
          </div>
        </div>

        <main className='relative z-10 flex flex-col items-center gap-5 w-full mt-[4vh] mb-10'>
          <TimeDisplay />
          <SiteSearch />
        </main>

        {/* Just below the middle, so the top of the tower still shows */}
        <div className='flex-1 flex items-center pb-[12vh]'>
          <AppsDisplay />
        </div>
      </div>
    </Wallpaper>
  );
};

export default Home;
