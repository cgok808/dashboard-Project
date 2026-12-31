# Dashboard

A personal start page that changes with the day and the weather. The wallpaper, glass tint and accent colours shift from morning to night, with weather, quick search and your favourite apps on top.

Built with React 19, Vite 7 and Tailwind CSS 4. It has no backend, no accounts and no API keys.

![The dashboard in the afternoon, with an orange forest wallpaper and dark glass panels](docs/day-dark.webp)

| Evening, white glass | Night, dark glass |
| --- | --- |
| ![Blue evening wallpaper with white glass panels](docs/evening-white.webp) | ![Night wallpaper with dark glass panels](docs/night-dark.webp) |

### Live weather background

Press the cloud button and the wallpaper becomes an animated sky that matches the weather outside.

| Partly cloudy | Sunset |
| --- | --- |
| ![Blue sky with drifting white clouds and white glass panels](docs/weather-day.webp) | ![Orange and purple clouds with the sun low on the right](docs/weather-sunset.webp) |

| Snow at night | Thunderstorm |
| --- | --- |
| ![Snowflakes falling through dark blue clouds](docs/weather-snow.webp) | ![Dark clouds and rain, lit up by a lightning bolt](docs/weather-storm.webp) |

*Screenshots use sample weather.*

## Features

- **Follows the time of day:** four wallpapers, each with its own matching panel tint and accent colour.
- **Your own wallpaper:** pick a photo and the glass tint and clock colour adjust to match it.
- **Live weather background:** press the cloud button for an animated sky that matches the weather outside, with drifting clouds, rain, snow, fog, lightning, stars and a sun that follows your sunrise and sunset. Press it again to go back to your wallpaper. The wallpaper menu can preview other weather and times of day until you reload.
- **Dark or white glass:** a switch in the corner changes the look and remembers your choice.
- **Weather:** current conditions and today's high and low for your approximate location.
- **Quick search:** searches Google by default. Start with `r`, `yt`, `am` or `sp` to search Reddit, YouTube, Amazon or Spotify instead; the **?** icon lists them. Typing anywhere on the page goes straight to the search bar.
- **Your own app shortcuts:** press **Edit apps**, then pick a tile to replace or a **+** to add. The arrow tile moves between pages of seven. The name and icon are filled in from the link, or search all 1,512 Phosphor icons.
- **Installable:** once hosted, it can be added to a phone or computer like an app, and it still opens offline.

## How it works

- **One theme, eight looks.** Four times of day and two glass styles are all driven by CSS variables. Each wallpaper sets a tint and accents, each glass style decides how to use them, and components never need to know which is active.
- **Colours from a photo.** A custom wallpaper is shrunk to screen size, then sampled to choose the tint and to decide whether the clock should be light or dark. Photos are kept in IndexedDB because local storage is too small for them.
- **A sky drawn from the forecast.** The weather code, wind, sunrise and sunset become a set of colours and amounts. A small WebGL shader paints the sky and clouds from them, and a canvas on top draws the rain, snow and lightning. Conditions refresh every 15 minutes. With reduced motion on, the sky is a still picture without lightning.
- **1,512 icons without the weight.** A small Vite plugin turns the icon library into plain data that is only downloaded when the app editor opens. Each shortcut saves its own icon, so the start page never needs the full set.
- **Weather without a secret.** A key in a browser-only app is visible to anyone who opens it, so the app uses [Open-Meteo](https://open-meteo.com/) and [GeoJS](https://www.geojs.io/), which don't need one.
- **Built-in browser features first.** The app editor uses the native `<dialog>` element, which handles keyboard focus and the Esc key. Animations turn off for people who prefer reduced motion.

## Privacy

App shortcuts, settings and your wallpaper photo stay in your browser. They aren't uploaded, and they don't sync between devices. To show the weather, GeoJS estimates your location from your IP address, and the coordinates go to Open-Meteo.

## Run it yourself

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts a development server |
| `npm test` | Runs the search, app, colour and weather tests |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

The contents of `dist/` can go on any static host, including in a subfolder. Installing and offline use need HTTPS.

To change the default look, edit `DEFAULT_GLASS` in `src/pages/Home.jsx`. The starting apps are in `src/utils/apps.js`, and the popular icons are in `src/utils/icons.js`.

## Project structure

```
src/
  pages/Home.jsx        Page layout and glass setting
  components/           Wallpaper, clock, weather, search, apps
  hooks/                Custom wallpaper and weather state
  utils/                Search, app, wallpaper and weather logic
  App.css               Themes and glass styles
tests/                  Tests for the logic in utils/
vite-plugin-icons.js    Builds the searchable icon list
public/                 App icons, manifest and service worker
```

## Credits

- Wallpapers: based on artwork from the game [Firewatch](https://www.firewatchgame.com/) by Campo Santo
- Icons: [Phosphor](https://phosphoricons.com/), through [react-icons](https://react-icons.github.io/react-icons/)
- Weather: [Open-Meteo](https://open-meteo.com/)
