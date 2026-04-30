# Garden Grid

A single-user Square Foot Garden planner. Plan beds, schedule plantings
with replant queues, and get a derived calendar of watering, fertilizing,
and harvest tasks — all in your browser, no account, no backend.

Installable as a PWA. Data lives in IndexedDB; export/import JSON for
backup.

## Quick start

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

Production:

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

## Features

- **Plan** — drag empty grid to create raised beds (1×1 to 20×20),
  drag beds to move, right-click for copy / paste / clear / delete,
  five zoom levels.
- **Plant** — click a square to open a searchable catalog picker. Pick
  from ~49 bundled SFG crops (with plants/sq, days-to-maturity, harvest
  window, watering interval) or type a custom name. Up to 3 plantings
  per square in a replant queue.
- **Maintain** — mark planted/harvested with real dates, log waterings
  and fertilizings.
- **Calendar** — derived agenda of upcoming tasks across all beds.
  "Mark done" writes a log entry; the next due date advances.
- **Catalog** — manage your crop library. 🌱 Plant button arms a crop
  for click-to-place across many squares.
- **Multi-select** — Cmd/Ctrl-click to add a square to selection,
  Shift-click for range. Apply one crop to many squares at once.
- **Print** — print-friendly garden plan layout.
- **Offline** — installable PWA, full app works without network.

## Tech

Vite · React 19 · TypeScript · Tailwind CSS v4 · Dexie · Zustand ·
React Router · DnD Kit · Radix · Zod · React Hook Form · date-fns ·
vite-plugin-pwa · Vitest.

## Backup

Settings → Export JSON. Reset → wipe IndexedDB and import the file.
