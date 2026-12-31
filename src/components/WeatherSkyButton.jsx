import { PiCloudSun, PiCloudSunFill } from "react-icons/pi";

const WeatherSkyButton = ({ isOn, onChange }) => (
  <button
    type='button'
    aria-pressed={isOn}
    aria-label='Live weather background'
    title={isOn ? "Turn off live weather" : "Show live weather"}
    onClick={() => onChange(!isOn)}
    className='glass hover-pop relative grid place-items-center size-10 shrink-0 rounded-full text-xl cursor-pointer'
  >
    {isOn && (
      <span className='absolute inset-[0.1875rem] rounded-full bg-(--btn-hover)' />
    )}
    {isOn ? <PiCloudSunFill className='relative' /> : <PiCloudSun />}
  </button>
);

export default WeatherSkyButton;
