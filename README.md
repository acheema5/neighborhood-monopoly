# Neighborhood Monopoly

Frontend-only React prototype covering both the resident discovery experience and a
merchant portal (`/merchant`). See `project.md` for full product vision, scope, and the
Maker Day 2 demo script.

## Run locally

```bash
npm install
npm run dev
```

## Stack

- React + TypeScript + Vite
- React Router (navigation, bottom tabs, merchant routes under `/merchant`)
- Zustand (shared client-side demo state, persisted to `localStorage`)
- Leaflet / React Leaflet (Esri Light Gray canvas tiles over OpenStreetMap data, no API key)

## Presenting

- **Laptop/projector:** open the site full-screen. At widths ≥ 820px the app renders
  inside a phone frame (`src/components/DeviceFrame.tsx`) with a live status bar, so it
  reads as a mobile app. Sheets, modals and toasts are pinned to the phone screen.
- **Phone:** open the URL and "Add to Home Screen" — the manifest and icons in `public/`
  make it launch full-screen like an installed app.
- Business imagery is illustrated, not photographed: `StorefrontArt` draws a
  deterministic NYC storefront (facade, awning, sign, window glyph) for every business.

All data lives locally in `src/data/`. No backend, auth, or real APIs. Reset the
demo to its deterministic starting state from Profile → Settings → Reset progress.

## Deploy (Vercel)

This is a client-rendered SPA (React Router), so all routes must fall back to
`index.html` or deep links (e.g. `/app/business/la-cabra`) and page refreshes 404.
`vercel.json` adds the required rewrite — no extra project configuration needed
beyond the default Vite build (`npm run build`, output dir `dist`).

## Photo check-in

"Check in with a photo" opens an in-app step: residents take or choose a storefront
photo (or tap "Use a sample photo" when demoing on a laptop), then a short simulated
verification collects the property. Photos stay in the browser and are never uploaded.

## Neighborhoods

17 Manhattan neighborhoods, driven by two static files:

- `src/data/nyc/neighborhoods.json`: name, tagline, map center and zoom. `status: "pilot"` marks the
  fully developed East Village (detailed seed in `eastVillageSeed.json`, events, per-shop badges).
- `src/data/nyc/businesses.json`: ~100 real businesses (name, category, address, coordinates).
  Each was confirmed as a named place in OpenStreetMap or by a web search; closed ones were removed.
  Menus and rewards are generated from category templates in `src/data/businesses.ts`.

To add a neighborhood, add an entry to `neighborhoods.json` and its businesses to `businesses.json`.
It then appears on the onboarding map, in the Explore switcher, in Collection/Profile progress, and in
the merchant claim flow. Every business uses the same check-in and reward logic; non-pilot
neighborhoods share one "<Name> Explorer" badge earned with the first property collected there.
