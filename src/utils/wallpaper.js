const MAX_WIDTH = 2560;
const SAMPLE = 32;

// Photos are too big for localStorage, so they go in IndexedDB
const withStore = (mode, run) =>
  new Promise((resolve, reject) => {
    const open = indexedDB.open("dashboard", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("wallpaper");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction("wallpaper", mode);
      const request = run(transaction.objectStore("wallpaper"));
      transaction.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });

export const loadPhoto = () => withStore("readonly", (s) => s.get("photo"));
export const savePhoto = (photo) =>
  withStore("readwrite", (s) => s.put(photo, "photo"));
export const deletePhoto = () =>
  withStore("readwrite", (s) => s.delete("photo"));

// Average colour of part of a square image; edges are fractions of its size
const average = (pixels, [left, top, right, bottom]) => {
  const size = Math.sqrt(pixels.length / 4);
  const sum = [0, 0, 0];
  let count = 0;
  for (let y = Math.floor(top * size); y < bottom * size; y++)
    for (let x = Math.floor(left * size); x < right * size; x++) {
      for (let c = 0; c < 3; c++) sum[c] += pixels[(y * size + x) * 4 + c];
      count++;
    }
  return sum.map((total) => total / count);
};

const brightness = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

const WHOLE = [0, 0, 1, 1];
const BEHIND_CLOCK = [0.25, 0.1, 0.75, 0.4];

// Picks a glass tint and readable clock colour to go with a background
export const themeFrom = (overall, behindClock) => {
  const isLightSky = brightness(behindClock) > 140;

  const scale = 55 / Math.max(...overall, 55);
  const panel = overall.map((c) => Math.round(c * scale)).join(" ");
  const accent = overall.map((c) => Math.round(c * 0.35 + 255 * 0.65));

  return {
    "--panel": panel,
    "--accent-on-dark": `rgb(${accent.join(" ")})`,
    "--accent-on-white": `rgb(${panel})`,
    "--on-sky": isLightSky ? `rgb(${panel})` : "#fff",
    "--sky-shadow": isLightSky ? "rgb(255 255 255 / 0.7)" : "rgb(0 0 0 / 0.6)",
  };
};

// The same, from a square of RGBA pixels
export const getTheme = (pixels) =>
  themeFrom(average(pixels, WHOLE), average(pixels, BEHIND_CLOCK));

const draw = (image, width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, width, height);
  return { canvas, context };
};

// Shrinks a chosen file to screen size and works out its colours
export const preparePhoto = async (file) => {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_WIDTH / image.width);
  const { canvas } = draw(
    image,
    Math.round(image.width * scale),
    Math.round(image.height * scale)
  );
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85)
  );
  if (!blob) throw new Error("The photo could not be converted");

  const { context } = draw(image, SAMPLE, SAMPLE);
  const theme = getTheme(context.getImageData(0, 0, SAMPLE, SAMPLE).data);
  image.close();
  return { blob, theme };
};
