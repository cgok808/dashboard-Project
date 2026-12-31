import { useEffect, useRef } from "react";
import { createSky } from "../utils/sky";
import { createPrecipitation } from "../utils/precipitation";

const toCss = (color) => `rgb(${color.map(Math.round).join(" ")})`;

const WeatherSky = ({ sky }) => {
  const skyRef = useRef(null);
  const fallRef = useRef(null);
  const latest = useRef(sky);
  const redraw = useRef(null);

  useEffect(() => {
    const clouds = createSky(skyRef.current);
    const fall = createPrecipitation(fallRef.current);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    let frame;

    const draw = (now) => {
      const still = motion.matches;
      if (!still) frame = requestAnimationFrame(draw);
      const { rain, snow } = latest.current;
      // Clouds alone are slow enough to draw at half the rate
      if (!still && !rain && !snow && now - last < 30) return;

      const seconds = still ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const flash = fall.draw(latest.current, seconds);
      clouds.draw(latest.current, seconds, flash);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      clouds.resize();
      fall.resize();
      start();
    };

    redraw.current = () => motion.matches && start();
    resize();
    window.addEventListener("resize", resize);
    motion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", start);
      clouds.destroy();
    };
  }, []);

  useEffect(() => {
    latest.current = sky;
    redraw.current();
  }, [sky]);

  const [top, horizon] = sky.colors;
  return (
    <div
      className='weather-sky'
      aria-hidden='true'
      // Shows by itself if the browser can't draw the clouds
      style={{ background: `linear-gradient(${toCss(top)}, ${toCss(horizon)})` }}
    >
      <canvas ref={skyRef} />
      <canvas ref={fallRef} />
    </div>
  );
};

export default WeatherSky;
