# FarmTrack

A premium dark-theme farm management mobile app built with Expo (React Native), targeting Android and iOS.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) with Expo Router v6
- State: React Context + AsyncStorage (demo/local mode)
- Icons: @expo/vector-icons (Ionicons + Feather)
- API: Express 5 (api-server artifact)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo React Native app (FarmTrack)
  - `app/_layout.tsx` — Root layout with providers (Auth, QueryClient, SafeArea, etc.)
  - `app/(tabs)/` — Tab screens: Dashboard, Crops, Customers, Sales, More
  - `app/login.tsx` — Login / Register screen
  - `app/completed-crops.tsx`, `app/inventory.tsx`, `app/expenses.tsx` — Stack screens
  - `contexts/AuthContext.tsx` — Auth state with AsyncStorage persistence
  - `services/dataService.ts` — All CRUD operations via AsyncStorage + seed data
  - `constants/colors.ts` — FarmTrack dark theme palette
  - `hooks/useColors.ts` — Theme hook
  - `types/index.ts` — Shared TypeScript types

## Architecture decisions

- Demo mode only: any valid email + 6-char password creates a local user — no backend required.
- Seed data auto-populates on first login (crops, customers, sales, expenses, inventory).
- Dark theme forced always: both `light` and `dark` color scheme keys return FarmTrack palette.
- NativeTabs (liquid glass) removed — uses classic Tabs with BlurView for iOS, solid for Android/web.
- Import path alias `@/` maps to the `artifacts/mobile/` root directory.

## Product

FarmTrack is a farm management app with:
- **Login/Register** — demo mode, AsyncStorage persistence
- **Dashboard** — summary stats (revenue, crops, customers, top crops)
- **Crops** — manage active crop records with status tracking
- **Customers** — customer directory with contact info
- **Sales** — sales ledger with crop/customer linkage
- **More** — navigation hub to Completed Crops, Inventory, Expenses + Logout
- **Completed Crops** — archive of harvested crops
- **Inventory** — track supplies and stock levels
- **Expenses** — expense log by category

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Do NOT import from `expo-router/unstable-native-tabs` — this module is not available in expo-router 6.0.x installed in this project. Use classic `Tabs` from `expo-router` instead.
- Metro takes ~30s to start the web preview on first launch — the workflow health check needs sufficient timeout.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
