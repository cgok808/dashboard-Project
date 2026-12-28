import { PiMoonFill, PiSunFill } from "react-icons/pi";

const GlassSwitch = ({ glass, onChange }) => {
  const isWhite = glass === "white";

  return (
    <button
      type='button'
      role='switch'
      aria-checked={isWhite}
      aria-label='White glass'
      title={isWhite ? "Switch to dark glass" : "Switch to white glass"}
      onClick={() => onChange(isWhite ? "dark" : "white")}
      className='glass hover-pop relative flex items-center justify-between w-18 h-10 px-2.5 rounded-full text-lg cursor-pointer'
    >
      <span
        className={`absolute left-1 top-1/2 -translate-y-1/2 size-8 rounded-full bg-(--btn-hover) transition-transform duration-200 ${
          isWhite ? "translate-x-[1.875rem]" : ""
        }`}
      />
      <PiMoonFill className='relative' />
      <PiSunFill className='relative' />
    </button>
  );
};

export default GlassSwitch;
