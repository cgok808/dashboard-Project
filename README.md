# Homepage

A personal browser start page / new-tab replacement, built with React, Vite, and Tailwind CSS.

## Features

- **Time-aware wallpaper** — background image changes with the time of day (morning, day, evening, night).
- **Greeting & clock** — live greeting, date, and time display.
- **Weather** — current conditions and today's high/low via [Open-Meteo](https://open-meteo.com/), with your approximate location from [GeoJS](https://www.geojs.io/). No API key needed.
- **To-do list** — quick task list persisted to `localStorage`, with inline editing.
- **Site search** — a single search box that defaults to Google, with shortcut prefixes to jump straight to other sites:
  - `r <query>` — Reddit
  - `yt <query>` — YouTube
  - `am <query>` — Amazon
  - `sp <query>` — Spotify
- **App shortcuts** — quick-launch icons for frequently used sites (YouTube, Reddit, Spotify, Steam, GitHub, Google Drive, Gmail), with a toggle for an alternate icon set.

All UI panels use a shared glassmorphism card style (`GlassCard`). A switch in the top-right corner changes between dark glass (the default) and white glass, and your choice is saved. To change the default, edit `DEFAULT_GLASS` in `src/pages/Home.jsx`.

## Getting started

### Prerequisites

- Node.js

### Setup

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

## Tech stack

- [React 19](https://react.dev/)
- [Vite 7](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [react-icons](https://react-icons.github.io/react-icons/) (Phosphor icon set)

## Project structure

```
src/
  App.jsx                 # App entry, renders Home
  pages/
    Home.jsx              # Page layout
  components/
    Wallpaper.jsx          # Time-of-day background
    TimeDisplay.jsx        # Greeting / date / clock
    WeatherDisplay.jsx     # Weather widget
    ToDoList.jsx           # Task list
    SiteSearch.jsx         # Search box with shortcuts
    AppsDisplay.jsx        # Quick-launch app icons
    GlassCard.jsx          # Shared glass-panel container
    GlassSwitch.jsx        # Dark / white glass switch
  assets/pictures/         # Time-of-day wallpaper images
```
