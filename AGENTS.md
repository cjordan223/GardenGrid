# Garden Grid

Single-user Square Foot Garden planner. Installable PWA with Supabase-backed
account data and an optional direct browser-side garden helper runtime.
Originally a clean-slate rewrite of the 2012 sfgplanner.com app.

Remote: https://github.com/cjordan223/GardenGrid

## Run

```sh
pnpm install     # once
pnpm dev         # http://localhost:5173
pnpm test        # vitest
pnpm build && pnpm preview --host 127.0.0.1 --port 4173
```

Use `pnpm` for dependency and script commands. `package.json` and
`pnpm-lock.yaml` are the authoritative package metadata.

The legacy 2012 mirror previously sat at `../sfg-planner/`. It is not part of
this project and should only be used as historical reference.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`, no PostCSS config)
- React Router v7 with `createBrowserRouter`
- Supabase auth + hosted Postgres for per-user data
- TanStack React Query for app-data loading and invalidation
- Zustand for transient plan state (`selection`, `zoom`, `dragRect`,
  `clipboardBed`, `armedCrop`, `contextCell`, layout edit mode)
- React Hook Form + Zod resolver for the catalog form. Square Editor uses raw
  React state.
- date-fns for date math
- DnD Kit for bed moves + raw pointer events for drag-to-create rectangles
- Radix Dialog + Context Menu primitives
- vite-plugin-pwa `generateSW`
- Vitest + React Testing Library

## Layout

```text
src/
  main.tsx                  router + StrictMode + auth/query providers
  index.css                 Tailwind theme and global styles
  app/
    AppShell.tsx            sidebar/mobile nav + outlet + app-data loading states
    lazyRoutes.tsx          route-level lazy imports
    routeSuspense.tsx       route loading boundaries
    useInstallPrompt.ts     beforeinstallprompt capture for /app/settings
  auth/
    AuthProvider.tsx        Supabase session restore, OTP sign-in, sign-out
    RequireAuth.tsx         redirects signed-out users to /auth?next=...
    auth-context.ts         auth context and hook
  pages/
    LandingPage.tsx         public landing page
    AuthPage.tsx            magic-link sign-in
    AuthCallbackPage.tsx    auth callback redirect handling
    PlanPage.tsx            toolbar + banners + helper + design surface + summary
    CalendarPage.tsx        derived agenda and task completion
    CatalogPage.tsx         starter/custom crop search and CRUD
    SettingsPage.tsx        profile, counts, install, guide/helper runtime notes
    CentralCoastGuidePage   site-specific growing reference
  plan/
    DesignSurface.tsx       drag-to-create + DnD context + paste-at-cursor
    Bed.tsx                 draggable bed + right-click menu
    Square.tsx              click handling: arm/select/edit
    SquareEditorDialog.tsx  planting queue, logs, inline catalog/autocomplete
    CatalogPicker.tsx       searchable list used in editor + selection
    CropAutocomplete.tsx    free text plus catalog match helper
    PlacementBanner.tsx     banner when armedCrop is set
    SelectionBanner.tsx     "Plant in N selected" flow
    PlanToolbar.tsx         zoom, bed view, edit layout, add bed
    AddBedDialog.tsx        quick-add by W/H, finds first empty slot
    SummaryPanel.tsx        detail slot + totals + planning + harvest timeline
    PlanningPanel.tsx       baseline warnings, crop categories, next crops
    Totals.tsx              square and planting totals
    HarvestTimeline.tsx     derived harvest window summary
    plantingActions.ts      plantCropInSquare + plantCropInMany helpers
    planningInsights.ts     pure planning baseline derivation
    planningPreferences.ts  local UI preferences for planning warnings
    squareDisplay.ts        pure square-label/tone derivation
    squareUtils.ts          date helpers (harvestStart/End, todayISO)
    planStore.ts            zustand UI store
    useDragRect.ts          pointer-event drag-rectangle gesture
    contextMenuPrimitives   Radix wrapper item helper
  catalog/
    CropDialog.tsx          RHF + Zod custom crop form
  calendar/
    derive.ts               pure (plantings, crops, logs, range) -> Task[]
    useDerivedTasks.ts      hook wiring app data -> deriveTasks
  assistant/
    GardenHelperRail.tsx    lazy-loaded helper rail container
    GardenHelperPanel.tsx   plan-aware helper chat UI
    gardenHelperContext.ts  system prompt and garden-state snapshot
    directHelperRuntime.ts  OpenAI-compatible response helpers
  data/
    AppDataProvider.tsx     React Query app-data context provider
    app-data-context.ts     app-data context and hook
    api.ts                  Supabase persistence layer
    zod.ts                  runtime schemas + row mappers
    starterCatalog.ts       starter crop parser
    starterCrops.json       starter crop dataset
  lib/
    id.ts                   newId() = crypto.randomUUID()
    supabase.ts             Supabase client
  test/setup.ts             jest-dom setup
supabase/migrations/        hosted Postgres migrations
```

## Conventions

- **Zod is the schema source of truth.** App/domain shapes and Supabase row
  mappings live in `src/data/zod.ts`. Persistence helpers parse at the boundary.
- **IDs are UUIDs**, generated via `newId()`. New persisted records should pass
  through the appropriate Zod schema before saving.
- **Coordinates are in cell units, never pixels.** `Bed.x/y/w/h` and
  `Planting.sx/sy` are integer cells. Tile size is display-only via the zoom
  store.
- **No app-owned sync server.** Core data flow is React -> app-data provider ->
  Supabase. The garden helper calls the configured OpenAI-compatible endpoint
  directly from the browser.
- **`verbatimModuleSyntax` is on.** Zod value+type pairs under the same name
  import cleanly with regular `import { Garden }`.
- **Click flows in `Square.tsx`:** Shift selects a range, Cmd/Ctrl toggles a
  square, and plain click plants an armed crop or opens the square editor.
- **Calendar tasks are derived.** Persist plantings and log entries; do not
  persist generated task rows.
- **Starter crops are local reference data.** Account-owned crop edits go to
  `user_crops`; bundled starter crop rows stay in `src/data/starterCrops.json`.

## Schema Migration Playbook

App data shape changes should update `src/data/zod.ts`, `src/data/api.ts` row
mapping as needed, and the matching Supabase migration under
`supabase/migrations/`.

When adding a new persisted field, update all of these together:

- domain schema
- row schema
- row-to-domain mapper
- domain-to-row mapper
- Supabase migration and RLS implications
- tests or fixtures that construct the affected shape

## PWA / Offline

Service workers do not register in `pnpm dev`. Test install/offline behavior
against a production build:

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

The service worker caches the app shell and static assets. Authenticated garden
data still depends on Supabase connectivity, and the optional helper depends on
the configured runtime endpoint.
