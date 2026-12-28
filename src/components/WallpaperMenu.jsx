import { useRef } from "react";
import { PiCheckBold, PiImage } from "react-icons/pi";

const WallpaperMenu = ({ wallpaper }) => {
  const { photo, isOn, error, show, choose, remove } = wallpaper;
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const [file] = e.target.files;
    if (file) choose(file);
    e.target.value = ""; // so the same file can be picked again
  };

  const renderChoice = (label, custom) => (
    <button
      type='button'
      aria-pressed={isOn === custom}
      onClick={() => show(custom)}
      className='option flex items-center justify-between px-3 py-2 rounded-lg'
    >
      {label}
      {isOn === custom && <PiCheckBold />}
    </button>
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
          {renderChoice("Time of day", false)}
          {photo && renderChoice("My photo", true)}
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
