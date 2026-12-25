# ShowSpark Live India

Live-data event discovery and seat booking app for 5 Indian metros.
Built as three plain files — no frameworks, no build step, no running cost.

Live site: https://bookinggggg.vercel.app

## What it does

- Pulls a real event/movie catalog from public APIs in the browser
- Live weather per city to nudge indoor/outdoor picks
- City tabs, genre filters and debounced live search against the API
- Seat-map booking with contiguous-block scoring, bestseller rows and accessible seats
- Digital pass with QR-style block, printable, saved in localStorage
- Poster override per event (URL or local upload)

## Data sources (all free)

| Source | Use | Key needed |
|---|---|---|
| TVmaze API | Default catalog: titles, genres, ratings, posters, summaries | No |
| Open-Meteo | Current weather for each city | No |
| TMDB | Optional switch: Indian now-playing movies | Free key, stored only in your browser |

Switch sources inside the app via **Live APIs → ⚙ Live APIs**. Responses are
cached in localStorage for 15 minutes to stay well inside rate limits. If every
API call fails, the built-in offline catalog renders instead.

## Structure

```
index.html   page structure, modals, semantic markup
styles.css   design tokens, flex/grid layouts, media queries, transitions
app.js       API layer, state, seat scoring, rendering (IIFE, vanilla JS)
```

## Techniques used on purpose

- Flexbox and CSS Grid for every layout, `min-width`/`max-width` containers
- Media queries at 480 / 768 / 1024 / 1440px plus print and reduced-motion blocks
- Attribute and state selectors (`[aria-pressed]`, `[data-state]`) over class toggling
- Hover/interaction animations through `transform` + `transition`, GPU-friendly
- Accessibility: focus-visible rings, ARIA labels, live region announcements

## Run locally

Open `index.html` directly, or serve the folder:

```bash
npx serve .
```

## Deploy

The repo deploys as a static site (Vercel `@vercel/static` via `vercel.json`).
Pushing to `main` and running `vercel deploy --prod` both publish the site.
