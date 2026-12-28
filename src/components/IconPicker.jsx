import { memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import { matchesIcon } from "../utils/iconSearch";
import { ICONS } from "../utils/icons";
import AppIcon from "./AppIcon";

const POPULAR = Object.keys(ICONS).map((icon) => ({ icon, label: icon }));

const IconGrid = memo(({ title, choices, selected, onPick }) => (
  <section aria-label={title}>
    <h3 className='text-sm font-semibold mb-1.5'>{title}</h3>
    <div className='grid grid-cols-7 gap-1.5 text-2xl'>
      {choices.map(({ icon, label, path }) => (
        <button
          key={icon}
          type='button'
          title={label}
          aria-label={label}
          aria-pressed={selected === icon}
          onClick={() => onPick({ icon, path })}
          className='option icon-choice grid place-items-center aspect-square rounded-lg'
        >
          <AppIcon app={{ icon, path, name: label }} />
        </button>
      ))}
    </div>
  </section>
));

const IconPicker = ({ name, selected, onPick }) => {
  const [query, setQuery] = useState("");
  const [allIcons, setAllIcons] = useState([]);
  const [status, setStatus] = useState("Loading more icons...");
  const search = useDeferredValue(query.trim());

  // The full set is only downloaded once the editor is opened
  useEffect(() => {
    import("virtual:all-icons")
      .then(({ default: icons }) => {
        setAllIcons(
          icons.map(([label, path]) => ({ icon: `all:${label}`, label, path }))
        );
        setStatus("");
      })
      .catch(() => setStatus("The full icon list couldn't be loaded."));
  }, []);

  const matches = useMemo(
    () => allIcons.filter(({ label }) => matchesIcon(label, search)),
    [allIcons, search]
  );

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex gap-2'>
        <button
          type='button'
          title='Use the first letter'
          aria-label='First letter'
          aria-pressed={selected === "letter"}
          onClick={() => onPick({ icon: "letter" })}
          className='option grid place-items-center size-10 shrink-0 rounded-lg text-xl'
        >
          <AppIcon app={{ icon: "letter", name: name || "A" }} />
        </button>
        <input
          type='search'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder='Search icons, like music'
          aria-label='Search icons'
          className='field flex-1 min-w-0 p-2 rounded-lg'
        />
      </div>
      <div className='icon-list flex flex-col gap-4 h-72 overflow-y-auto p-1'>
        {!search && (
          <IconGrid
            title='Popular'
            choices={POPULAR}
            selected={selected}
            onPick={onPick}
          />
        )}
        {matches.length > 0 && (
          <IconGrid
            title={`${search ? "Results" : "All icons"} (${matches.length.toLocaleString()})`}
            choices={matches}
            selected={selected}
            onPick={onPick}
          />
        )}
        <p role='status' className='text-sm empty:hidden'>
          {status || (matches.length === 0 && "No icons found. Try another word.")}
        </p>
      </div>
    </div>
  );
};

export default IconPicker;
