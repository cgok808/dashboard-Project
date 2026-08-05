# Homepage

A personal browser start page / new-tab replacement, built with React, Vite, and Tailwind CSS.

## Features

- **Time-aware wallpaper** — background image changes with the time of day (morning, day, evening, night).
- **Greeting & clock** — live greeting, date, and time display.
- **Weather** — current conditions and today's high/low via [WeatherAPI](https://www.weatherapi.com/), based on your location.
- **To-do list** — quick task list persisted to `localStorage`, with inline editing.
- **Site search** — a single search box that defaults to Google, with shortcut prefixes to jump straight to other sites:
  - `r <query>` — Reddit
  - `yt <query>` — YouTube
  - `am <query>` — Amazon
  - `sp <query>` — Spotify
- **App shortcuts** — quick-launch icons for frequently used sites (YouTube, Reddit, Spotify, Steam, GitHub, Google Drive, Gmail), with a toggle for an alternate icon set.

All UI panels use a shared glassmorphism card style (`GlassCard`).

## Getting started

### Prerequisites

- Node.js
- A [WeatherAPI](https://www.weatherapi.com/) API key (free tier works)

### Setup

```bash
npm install
```

Create a `.env` file in the project root with your WeatherAPI key:

```
VITE_WEATHER_API_KEY=your_api_key_here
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
  assets/pictures/         # Time-of-day wallpaper images
```
