import { useEffect, useState } from "react";
import {
  PiArrowsClockwise,
  PiCheckBold,
  PiPencilSimpleBold,
  PiPlusBold,
} from "react-icons/pi";
import { DEFAULT_APPS, getPages, PAGE_SIZE, setSlot } from "../utils/apps";
import AppEditor from "./AppEditor";
import AppIcon from "./AppIcon";

const loadApps = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("apps"));
    return Array.isArray(saved) ? saved : DEFAULT_APPS;
  } catch {
    return DEFAULT_APPS;
  }
};

const AppsDisplay = () => {
  const [apps, setApps] = useState(loadApps);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSlot, setEditedSlot] = useState(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [turns, setTurns] = useState(0);
  const [animating, setAnimating] = useState(null);

  useEffect(() => {
    localStorage.setItem("apps", JSON.stringify(apps));
  }, [apps]);

  const pages = getPages(apps, isEditing);
  // The chosen page can disappear when its last app is removed
  const activeIndex = pageIndex < pages.length ? pageIndex : 0;

  const pop = (id) => {
    setAnimating(id);
    setTimeout(() => setAnimating((s) => (s === id ? null : s)), 400);
  };

  const showNextPage = () => {
    setTurns(turns + 1);
    setPageIndex((activeIndex + 1) % pages.length);
  };

  const renderSlot = (app, slot) => {
    // Tiles move one after another when the page changes
    const style = { "--order": slot % PAGE_SIZE };

    if (isEditing)
      return (
        <li key={slot} className='app-slot' style={style}>
          <button
            type='button'
            onClick={() => setEditedSlot(slot)}
            aria-label={app ? `Change ${app.name}` : "Add an app"}
            title={app ? `Change ${app.name}` : "Add an app"}
            className={`glass icon-btn app-tile ${app ? "jiggle" : "border-dashed"}`}
          >
            {app ? <AppIcon app={app} /> : <PiPlusBold className='text-2xl' />}
          </button>
        </li>
      );

    return (
      <li key={slot} className='app-slot' style={style}>
        {app && (
          <a
            href={app.url}
            rel='noopener noreferrer'
            aria-label={app.name}
            title={app.name}
            onMouseDown={() => pop(slot)}
            className='glass icon-btn app-tile'
          >
            <AppIcon
              app={app}
              className={animating === slot ? "animate-pop" : ""}
            />
          </a>
        )}
      </li>
    );
  };

  return (
    <div className='flex flex-col items-center gap-5'>
      <nav aria-label='App shortcuts' className='grid'>
        {/* Every page sits in the same place, so one can glide out as the next
            glides in */}
        {pages.map((page, index) => (
          <ul
            key={page.start}
            inert={index !== activeIndex}
            data-side={
              index === activeIndex
                ? undefined
                : index < activeIndex
                  ? "left"
                  : "right"
            }
            className='app-page col-start-1 row-start-1 grid grid-cols-4 lg:grid-cols-8 gap-4 lg:gap-5'
          >
            {page.slots.map((app, i) => renderSlot(app, page.start + i))}
            {/* Keeps the arrow's place free */}
            <li aria-hidden='true' className='app-slot' />
          </ul>
        ))}
        {pages.length > 1 && (
          <button
            type='button'
            onClick={showNextPage}
            className='glass icon-btn app-tile col-start-1 row-start-1 self-end justify-self-end'
            aria-label='Show more apps'
            title='Show more apps'
          >
            <PiArrowsClockwise
              className='transition-transform duration-500 ease-out'
              style={{ transform: `rotate(${turns * 180}deg)` }}
            />
          </button>
        )}
      </nav>

      <button
        type='button'
        onClick={() => setIsEditing(!isEditing)}
        className='glass hover-pop flex items-center gap-2 h-9 px-4 rounded-full text-sm font-semibold cursor-pointer'
      >
        {isEditing ? <PiCheckBold /> : <PiPencilSimpleBold />}
        {isEditing ? "Done" : "Edit apps"}
      </button>

      {editedSlot !== null && (
        <AppEditor
          app={apps[editedSlot]}
          onSave={(app) => setApps(setSlot(apps, editedSlot, app))}
          onRemove={() => setApps(setSlot(apps, editedSlot, null))}
          onClose={() => setEditedSlot(null)}
        />
      )}
    </div>
  );
};

export default AppsDisplay;
