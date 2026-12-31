import { useRef } from "react";
import { PiCheckBold, PiImage } from "react-icons/pi";
import { PREVIEW_WEATHER } from "../utils/weather";

const PREVIEW_TIMES = [
  ["day", "Day"],
  ["sunset", "Sunset"],
  ["night", "Night"],
];

const WallpaperMenu = ({ wallpaper, preview, onPreview }) => {
  const { photo, isOn, isWeather, error, show, showWeather, choose, remove } =
    wallpaper;
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const [file] = e.target.files;
    if (file) choose(file);
    e.target.value = ""; // so the same file can be picked again
  };

  const renderChoice = (label, isChosen, onChoose) => (
    <button
      type='button'
      aria-pressed={isChosen}
      onClick={onChoose}
      className='option flex items-center justify-between px-3 py-2 rounded-lg'
    >
      {label}
      {isChosen && <PiCheckBold />}
    </button>
  );

  const renderPreview = (label, name, realLabel, options) => (
    <label className='flex items-center justify-between gap-3 text-sm'>
      {label}
      <select
        value={preview[name]}
        onChange={(e) => onPreview({ ...preview, [name]: e.target.value })}
        className='field w-32 shrink-0 px-2 py-1.5 rounded-lg cursor-pointer'
      >
        <option value=''>{realLabel}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <button
        type='button'
        popoverTarget='wallpaper-menu'
        aria-label='Wallpaper'
        title='Wallpaper'
        className='glass hover-pop grid place-items-center size-10 shrink-0 rounded-full text-xl cursor-pointer'
      >
        <PiImage />
      </button>

      <div
        id='wallpaper-menu'
        popover='auto'
        className='glass solid-glass fixed inset-auto top-16 right-4 m-0 w-64 p-4 rounded-2xl'
      >
        <div className='flex flex-col gap-2 text-left'>
          <h2 className='font-bold'>Wallpaper</h2>
          {renderChoice("Time of day", !isWeather && !isOn, () => show(false))}
          {renderChoice("Live weather", isWeather, () => showWeather(true))}
          {isWeather && (
            <div className='flex flex-col gap-2 px-1 pb-1'>
              {renderPreview("Weather", "code", "Real weather", PREVIEW_WEATHER)}
              {renderPreview("Time", "time", "Real time", PREVIEW_TIMES)}
            </div>
          )}
          {photo &&
            renderChoice("My photo", !isWeather && isOn, () => show(true))}
          <button
            type='button'
            onClick={() => fileRef.current.click()}
            className='btn-glass px-3 py-2 rounded-lg font-semibold'
          >
            {photo ? "Change photo" : "Choose a photo"}
          </button>
          {photo && (
            <button
              type='button'
              onClick={remove}
              className='icon-btn text-sm py-1'
            >
              Remove my photo
            </button>
          )}
          <input
            ref={fileRef}
            type='file'
            accept='image/*'
            onChange={handleFile}
            aria-label='Wallpaper photo'
            hidden
          />
          <p role='status' className='text-sm'>
            {error || "Your photo stays on this device."}
          </p>
        </div>
      </div>
    </>
  );
};

export default WallpaperMenu;
