# Garden Grid

Single-user Square Foot Garden planner. Installable PWA, browser-only,
no backend. Originally a clean-slate rewrite of the 2012 sfgplanner.com
app — see plan: `~/.claude/plans/what-if-you-werent-magical-hammock.md`.

Remote: https://github.com/cjordan223/GardenGrid

## Run

```sh
pnpm install     # once
pnpm dev         # http://localhost:5173
pnpm test        # vitest
pnpm build && pnpm preview --host 127.0.0.1 --port 4173
```

The legacy 2012 mirror previously sat at `../sfg-planner/`. It's not part
of this project — kept on disk only as historical reference.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`, no postcss)
- React Router v7 (library mode, BrowserRouter)
- Dexie.js + dexie-react-hooks (IndexedDB)
- Zustand for transient plan state (selection, zoom, dragRect,
  clipboardBed, armedCrop, contextCell)
- React Hook Form + Zod resolver (catalog form). Square Editor uses raw
  React state, not RHF (intentional — simpler).
- date-fns (all date math)
- DnD Kit (bed move) + raw pointer events (drag-to-create rectangle)
- Radix Dialog + Context Menu primitives (no shadcn yet)
- vite-plugin-pwa `generateSW`
- Vitest + RTL + `fake-indexeddb`

## Layout

```
src/
  main.tsx                router + StrictMode
  index.css               tailwind + leaf colour theme + print.css import
  print.css               @media print rules (uses [data-print-hide])
  app/
    AppShell.tsx          sidebar + outlet (mobile nav -> top bar)
    useInstallPrompt.ts   beforeinstallprompt capture for /settings button
  pages/
    PlanPage              toolbar + banners + design surface + summary
    CalendarPage          derived agenda
    CatalogPage           CRUD + search + 🌱 Plant button (arms crop)
    SettingsPage          counts, export/import, install, wipe
  plan/
    DesignSurface.tsx     drag-to-create + DnD context + paste-at-cursor
    Bed.tsx               draggable bed + right-click menu
    Square.tsx            click handling: arm/select/edit
    SquareEditorDialog    inline CatalogPicker for empty squares
    CatalogPicker.tsx     searchable list (used in editor + selection)
    PlacementBanner       amber banner when armedCrop is set
    SelectionBanner       sky banner with "Plant in N selected" picker
    PlanToolbar           zoom, print, + Add bed
    AddBedDialog          quick-add by W/H, finds first empty slot
    SummaryPanel          collapsible right panel
    Totals / HarvestTimeline
    plantingActions.ts    plantCropInSquare + plantCropInMany helpers
    squareUtils.ts        date helpers (harvestStart/End, todayISO)
    planStore.ts          zustand store (zoom, selection, armed, etc.)
    useDragRect.ts        pointer-event drag-rectangle gesture
    contextMenuPrimitives Item helper (Radix wrapper)
  catalog/
    CropDialog.tsx        RHF + Zod CRUD form
  calendar/
    derive.ts             pure (plantings, crops, logs, range) -> Task[]
    derive.test.ts        13 unit tests
    useDerivedTasks.ts    hook wiring useLiveQuery -> deriveTasks
  db/
    schema.ts             Dexie class, version 1
    zod.ts                ALL runtime schemas. Single source of truth.
    backup.ts             exportBackup / importBackup / wipeAll
    repos/                gardens, beds, plantings, crops, logs (+ test)
    seed.ts               first-run seeder for starter crops
  data/
    starterCrops.json     49-crop SFG starter dataset
  lib/id.ts               newId() = crypto.randomUUID()
  test/setup.ts           jest-dom + fake-indexeddb auto-install
```

## Conventions

- **Zod is the schema source of truth.** Every Dexie table has a Zod
  schema in `db/zod.ts`. Repos call `Schema.parse()` on every write —
  bad data gets caught at the boundary. The `Backup` schema mirrors
  the full DB.
- **IDs are UUIDs**, generated via `newId()`. Always pass through
  `Schema.parse()`.
- **Coordinates are in cell units, never pixels.** Bed.x/y/w/h,
  Planting.sx/sy are integer cells. Tile size is display-only via the
  zoom store.
- **No backend.** Every data flow is React → repo → Dexie → React via
  `useLiveQuery`.
- **`verbatimModuleSyntax` is on.** Zod's value+type pair under the
  same name imports cleanly with regular `import { Garden }`.
- **Click flows in Square.tsx**: shift = range select, cmd/ctrl =
  toggle select, plain click = (armed → plant; else → open editor).

## Schema migration playbook

In `db/schema.ts`, ADD a new `db.version(N+1).stores(...)` block. Never
drop tables. Field shape changes: write `.upgrade(tx => …)`. If `Backup`
shape changes, bump the Zod literal `version` and add an upgrade branch
in `importBackup`.

## PWA / offline

Service workers DO NOT register in `pnpm dev`. Test offline:

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
# Chrome -> DevTools -> Application -> Service Workers (active)
# DevTools -> Network -> Offline -> hard reload — full app must load
```

Install via address-bar icon in Chrome/Edge, or Add to Home Screen on
iOS Safari. `/settings` exposes a button when `beforeinstallprompt` fires.

## Print

Toolbar Print button calls `window.print()`. `src/print.css` hides
anything with `[data-print-hide]` (sidebar, toolbars, summary, mobile
nav, banners, help text).
