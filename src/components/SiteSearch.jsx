import { useEffect, useRef, useState } from "react";
import { PiQuestion } from "react-icons/pi";
import { engines, getSearch } from "../utils/search";
import { GlassCard } from "./GlassCard";

const SiteSearch = () => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  // Typing anywhere on the page goes to the search bar. Focusing on keydown is
  // enough: the browser then puts the character in the input itself.
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isCharacter = e.key.length === 1 && e.key !== " ";
      if (!isCharacter || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, select, dialog")) return;
      if (document.querySelector("dialog[open]")) return;
      inputRef.current.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    window.location.href = getSearch(query).url;
  };

  const engine = query.trim() && getSearch(query).name;

  return (
    <GlassCard className='w-full max-w-lg rounded-full p-1.5'>
      <form onSubmit={handleSearch} className='flex items-center gap-2'>
        <input
          ref={inputRef}
          type='text'
          placeholder='Search...'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className='flex-1 min-w-0 px-4 py-2 outline-none font-medium placeholder:text-(--fg)/90'
          aria-label='Search query'
        />
        <span aria-live='polite' className='text-sm text-(--fg)/80'>
          {engine}
        </span>
        <div className='relative flex'>
          <button
            type='button'
            aria-label='Search shortcuts'
            aria-describedby='search-hint'
            className='peer icon-btn text-2xl'
          >
            <PiQuestion />
          </button>
          <div
            id='search-hint'
            role='tooltip'
            className='glass solid-glass invisible opacity-0 peer-hover:visible peer-hover:opacity-100 peer-focus:visible peer-focus:opacity-100 transition-opacity duration-200 absolute right-0 top-full mt-4 w-64 p-4 rounded-2xl text-sm'
          >
            <p className='mb-2'>Start with a shortcut to search that site:</p>
            <ul>
              {Object.entries(engines).map(([prefix, { name }]) => (
                <li key={prefix} className='flex items-center gap-3 py-1'>
                  <kbd className='w-8 py-0.5 rounded bg-(--btn) text-center font-bold'>
                    {prefix}
                  </kbd>
                  {name}
                </li>
              ))}
            </ul>
            <p className='mt-2 text-(--fg)/80'>
              Like “yt lofi beats”. Anything else goes to Google.
            </p>
          </div>
        </div>
        <button
          type='submit'
          className='btn-glass px-5 py-2 rounded-full font-semibold'
          aria-label='Search'
        >
          Go
        </button>
      </form>
    </GlassCard>
  );
};

export default SiteSearch;
