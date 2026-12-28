import { useEffect, useState } from "react";
import Wallpaper from "../components/Wallpaper";
import TimeDisplay from "../components/TimeDisplay";
import ToDoList from "../components/ToDoList";
import AppsDisplay from "../components/AppsDisplay";
import WeatherDisplay from "../components/WeatherDisplay";
import SiteSearch from "../components/SiteSearch";
import GlassSwitch from "../components/GlassSwitch";

const DEFAULT_GLASS = "dark"; // "dark" or "white"

const getSavedGlass = () => {
  const saved = localStorage.getItem("glass");
  return saved === "dark" || saved === "white" ? saved : DEFAULT_GLASS;
};

const Home = () => {
  const [glass, setGlass] = useState(getSavedGlass);

  useEffect(() => {
    localStorage.setItem("glass", glass);
  }, [glass]);

  return (
    <Wallpaper glass={glass}>
      <div className='flex justify-end p-4 pb-0 md:absolute md:top-0 md:right-0 md:z-50'>
        <GlassSwitch glass={glass} onChange={setGlass} />
      </div>
      <div className='flex flex-col justify-center items-center gap-8 md:flex-row md:justify-around min-h-screen p-4 box-border overflow-y-auto'>
        {/* Left side */}
        <div className='flex flex-col justify-center md:items-center md:h-full mb-8 md:mb-0 gap-8'>
          <SiteSearch />
          <ToDoList />
        </div>

        {/* Right side */}
        <div className='flex flex-col justify-center items-center gap-[2rem] transform-gpu will-change-transform'>
          <div className='lg:py-[1.25rem] py-4 flex items-center justify-around gap-8 transform-gpu will-change-transform'>
            <WeatherDisplay className='md:w-auto w-48' />
            <div className='md:w-auto w-48 flex justify-center'>
              <TimeDisplay />
            </div>
          </div>
          <div className='mb-4 -translate-y-4'>
            <AppsDisplay />
          </div>
        </div>
      </div>
    </Wallpaper>
  );
};

export default Home;
