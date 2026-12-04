# CLAUDE.md

**Read `CODEBASE_MAP.md` first.** It covers the stack, folders, auth flow, the data layer, the data model and known
risks. Read it instead of re-exploring the codebase, and update it whenever you change auth, the data layer, routes
or the data model.

## Commands
```sh
npm install
npm run dev        # http://localhost:5173 (demo auth + seeded browser store if no .env.local)
npm run lint       # must pass with 0 warnings
npx tsc --noEmit   # type-check
npm run build      # tsc && vite build
```
There is no test runner. Verify with lint, tsc, build, and by running the app.

## Architecture rules
- **Data:** UI code uses only `api` from `src/data` (contract in `src/data/api.ts`). The current implementation
  (`src/data/local`) is a TEMPORARY IndexedDB store; a .NET HTTP API will replace it by implementing the same
  `DataApi`. Keep new methods resource-oriented and note their REST route in `api.ts`.
- **Auth:** UI code uses only `useAuth()` from `src/auth/AuthContext`. Supabase is used when `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_ANON_KEY` are set; otherwise the local demo auth (`src/auth/demoAuth.ts`) runs.
- `localStorage["user"]` (`{ uid, firstName, lastName, email }`) is a session cache written only by `AuthProvider`.
- `api.*.watch*` callbacks set state, so never list that state in the same effect's dependencies (endless loop).

## Conventions
- Don't change features, UI or styling unless the task requires it.
- Never commit secrets. Config comes from `VITE_*` env vars, and every variable is listed in `.env.example`.
