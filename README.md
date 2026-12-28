# Pritam & Tuhina — wedding invitation

An animated wedding invitation: a sealed embossed envelope opens in 3D, silk curtains
with pearl tie-backs part with real cloth physics, then the invitation follows
(countdown, gallery, events and RSVP).

## Stack
- **Vite + React 19 + TypeScript**, CSS Modules per component
- Hand-written **WebGL** for the opening (envelope relighting, Verlet cloth simulation)
- Deployed on **Netlify** from this repo (`npm run build` → `dist/`)

## Editing content
All text, dates, places and photos are in [`src/content.ts`](src/content.ts).
Images live in `public/img/`.

## Project layout
```
src/
  content.ts            ← names, date, venue, events, photos, captions
  App.tsx               ← page composition
  components/           ← Hero, Countdown, Gallery, Events, Rsvp, Footer, Opening, Petals
  opening/              ← WebGL scene: envelope.ts, curtain.ts, pearls.ts, scene.ts (timeline)
  lib/                  ← petals, motion helpers, hooks
  styles/global.css     ← colour tokens and base styles
```

## Run locally
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
