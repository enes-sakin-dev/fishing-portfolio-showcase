# Fishing Portfolio

An interactive portfolio set on a fishing dock. Pick a section from the in-scene menu and it opens on a paper scroll, while the water moves with the music.

## Features

- PixiJS scene with parallax layers and simulated water
- Water that reacts to the bass and volume of the playing track (Web Audio API)
- Two backgrounds, shore and pixel art; one is chosen at random on load and you can switch at any time
- Built-in lo-fi music player

## Controls

| Key | Action |
| --- | --- |
| `↑` / `↓` | Move through the menu |
| `Enter` or `Space` | Open the section |
| `Esc` | Go back |

## Stack

React 19, TypeScript, Vite, PixiJS 8, Zustand, Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the production build and `npm run lint` runs ESLint.

## Run with Docker

```bash
docker compose up -d --build
```

Serves the built site with nginx on port 8080.

## Structure

```
src/data/portfolio.tsx    The portfolio text: edit this to change the content
src/game/                 Scene, water, parallax and keyboard input
src/audio/                Music analysis that drives the water
src/ui/                   Music player, background switcher and scroll
src/store/                Shared state
```
