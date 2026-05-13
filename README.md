# Garden Grid

Garden Grid is a single-user Square Foot Garden planner. It provides an
installable PWA for laying out raised beds, placing crops by square, tracking
planting care, and reviewing a derived garden calendar.

User data is account-backed through Supabase auth and hosted Postgres. The app
also includes an optional browser-side garden helper that can call an
OpenAI-compatible chat endpoint directly from the client.

## Current Scope

- **Plan** - create raised beds on a cell grid, move beds, copy/paste or clear
  beds from the context menu, and switch between visual and info bed views.
- **Plant** - place starter or custom crops into individual squares, queue up
  to three plantings per square, and edit planting dates, yield, notes, and log
  entries from the square detail panel.
- **Select** - Cmd/Ctrl-click toggles individual squares, Shift-click selects a
  range, and selected squares can be planted in one action.
- **Calendar** - derive planting, watering, fertilizing, and harvest tasks from
  live garden data. Marking a task done writes a log entry.
- **Catalog** - search the starter crop catalog, create account-owned custom
  crops, and arm a crop for click-to-place planting.
- **Planning** - summarize square usage, baseline crop categories, warnings,
  suggested next crops, totals, and harvest timing.
- **Reference** - expose a Central Coast growing guide from Settings for the
  current site-specific reference material.
- **Garden helper** - optional plan-aware chat using the configured
  OpenAI-compatible runtime.
- **PWA** - static assets are cached for installable app behavior. Supabase data
  access and the helper runtime still require reachable network endpoints.

## Quick Start

```sh
pnpm install
pnpm dev
```

The Vite dev server runs at http://localhost:5173.

Production preview:

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

## Configuration

Create a local `.env` from `.env.example` and set the public Supabase values for
the project:

```sh
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-publishable-key
```

Optional helper runtime settings:

```sh
VITE_GARDEN_HELPER_BASE_URL=http://host:11434/v1
VITE_GARDEN_HELPER_MODEL=gemma3:12b-it-qat
VITE_GARDEN_HELPER_API_KEY=ollama
VITE_GARDEN_HELPER_MAX_TOKENS=700
VITE_GARDEN_HELPER_TIMEOUT_MS=45000
```

The helper is called directly by the browser at
`<VITE_GARDEN_HELPER_BASE_URL>/chat/completions`, so the target runtime must be
reachable from the browser and allow the request.

## Scripts

```sh
pnpm dev          # Vite development server
pnpm build        # TypeScript build plus production Vite bundle
pnpm preview      # Preview the production bundle
pnpm test         # Vitest test suite
pnpm test:watch   # Vitest watch mode
pnpm lint         # ESLint
```

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 through `@tailwindcss/vite`
- React Router v7 with lazy route modules
- Supabase auth and hosted Postgres
- TanStack React Query for app-data loading and invalidation
- Zustand for transient plan UI state
- React Hook Form + Zod resolver for the crop form
- date-fns for date math
- DnD Kit for bed moves and raw pointer events for drag-to-create beds
- Radix Dialog and Context Menu primitives
- vite-plugin-pwa with `generateSW`
- Vitest + React Testing Library

## Data Model

Runtime schemas and Supabase row mappers live in `src/data/zod.ts`. The app
persists profiles, gardens, beds, user crops, plantings, and log entries through
`src/data/api.ts`.

Supabase schema changes belong in `supabase/migrations/` and should be kept in
sync with the matching Zod schemas and row mappers.

## Project Layout

```text
src/
  main.tsx                 router, auth provider, React Query provider
  index.css                Tailwind theme and global styles
  app/                     app shell, lazy routes, route suspense, install hook
  auth/                    Supabase session context and route guard
  pages/                   landing, auth, planner, calendar, catalog, settings, guide
  plan/                    garden layout, square editing, planning summaries
  catalog/                 custom crop dialog
  calendar/                derived task logic and tests
  assistant/               plan-aware helper prompt and direct runtime helpers
  data/                    app-data provider, Supabase API, schemas, starter catalog
  lib/                     shared utilities and Supabase client
  test/                    Vitest setup
supabase/migrations/       hosted Postgres schema migrations
public/                    app icons and static assets
```

## PWA Notes

Service workers do not register in `pnpm dev`. To inspect install/offline
behavior:

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

Then use browser DevTools to inspect the registered service worker. The app
shell is cached by the service worker; authenticated data reads and writes still
depend on Supabase connectivity.
