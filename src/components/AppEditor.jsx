import { useEffect, useRef, useState } from "react";
import { PiXBold } from "react-icons/pi";
import { describeUrl, toUrl } from "../utils/apps";
import AppIcon from "./AppIcon";
import IconPicker from "./IconPicker";

// Name and icon follow the link until the person sets them
const AppEditor = ({ app, onSave, onRemove, onClose }) => {
  const [url, setUrl] = useState(app?.url ?? "");
  const [name, setName] = useState(null);
  const [icon, setIcon] = useState(null);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    urlRef.current.select(); // ready to type over
  }, []);

  const href = toUrl(url);
  const isSameLink = app && url === app.url;
  const suggested = isSameLink ? app : href ? describeUrl(href) : null;
  const preview = {
    name: name ?? suggested?.name ?? "",
    icon: (icon ?? suggested)?.icon ?? "letter",
    path: (icon ?? suggested)?.path,
  };

  const close = () => dialogRef.current.close();

  const save = (e) => {
    e.preventDefault();
    if (!href) {
      setError("Enter a website, like github.com");
      return;
    }
    onSave({
      url: href,
      name: preview.name.trim() || describeUrl(href).name,
      icon: preview.icon,
      path: preview.path,
    });
    close();
  };

  const remove = () => {
    onRemove();
    close();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={app ? `Change ${app.name}` : "Add an app"}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && close()}
      className='glass glass-dialog m-auto w-[min(30rem,94vw)] max-w-none max-h-[94dvh] overflow-y-auto rounded-2xl'
    >
      <form onSubmit={save} className='flex flex-col gap-4 p-5'>
        <div className='flex items-center justify-between'>
          <h2 className='text-xl font-bold'>
            {app ? "Change app" : "Add an app"}
          </h2>
          <button
            type='button'
            onClick={close}
            aria-label='Close'
            className='icon-btn p-1 text-lg'
          >
            <PiXBold />
          </button>
        </div>

        <div className='flex items-center gap-4'>
          <span className='glass app-tile shrink-0'>
            <AppIcon app={preview} />
          </span>
          <div className='flex flex-col gap-2 flex-1 min-w-0'>
            <input
              ref={urlRef}
              type='text'
              inputMode='url'
              autoCapitalize='none'
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError("");
              }}
              placeholder='Website, like github.com'
              aria-label='Website'
              aria-invalid={Boolean(error)}
              className='field p-2 rounded-lg'
            />
            <input
              type='text'
              value={preview.name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Name'
              aria-label='Name'
              className='field p-2 rounded-lg'
            />
          </div>
        </div>
        <p role='alert' className='text-sm font-semibold empty:hidden'>
          {error}
        </p>

        <IconPicker
          name={preview.name}
          selected={preview.icon}
          onPick={setIcon}
        />

        <div className='flex gap-2'>
          <button
            type='submit'
            className='btn-glass flex-1 py-2 rounded-lg font-semibold'
          >
            {app ? "Save" : "Add"}
          </button>
          {app && (
            <button
              type='button'
              onClick={remove}
              className='option px-4 rounded-lg font-semibold'
            >
              Remove
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
};

export default AppEditor;
