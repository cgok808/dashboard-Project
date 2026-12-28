import { useState, useEffect } from "react";

const TimeDisplay = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hour = time.getHours();
  let greeting;

  if (hour < 12) {
    greeting = "Good morning";
  } else if (hour < 18) {
    greeting = "Good afternoon";
  } else {
    greeting = "Good evening";
  }

  const weekday = time.toLocaleDateString(undefined, { weekday: "long" });
  const month = time.toLocaleDateString(undefined, { month: "long" });
  const day = time.getDate();
  const year = time.getFullYear();

  const customDate = `${weekday.slice(0, 3)}, ${month.slice(0, 3)} ${day}, ${year}`;

  return (
    <header className='text-center text-(--on-sky)'>
      <time
        dateTime={time.toISOString()}
        className='block font-bold leading-none tracking-wide text-7xl md:text-8xl'
      >
        {time.toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
        })}
      </time>
      <h1 className='mt-3 text-xl md:text-2xl font-medium'>
        {greeting} • {customDate}
      </h1>
    </header>
  );
};

export default TimeDisplay;
