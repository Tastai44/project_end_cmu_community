# CLAUDE.md

**Read `CODEBASE_MAP.md` first.** It covers the stack, folders, auth flow, every data-access site, the data
model and known risks. Read it instead of re-exploring the codebase, and update it whenever you change
auth, the data layer, routes or the data model.

## Commands
```sh
npm install
npm run dev        # http://localhost:5173
npm run lint       # must pass with 0 warnings
npx tsc --noEmit   # type-check
npm run build      # tsc && vite build
```
There is no test runner. Verify with lint, tsc, build, and by running the app.

## Migration in progress (branch `updateCode`)
- Auth: CMU OAuth and Firebase Auth → **Supabase Auth** (Google + email/password only).
- Data: Firebase Firestore/Storage → a **repository layer in `src/data/`** backed by a temporary browser store.
  A .NET HTTP API will replace that store later.
- `CODEBASE_MAP.md` says whether it describes the pre- or post-migration code.

## Conventions
- UI code must not touch storage, Supabase or any SDK directly. Data goes through `src/data/`, and auth goes through `src/auth/`.
- Don't change features, UI or styling unless the task requires it.
- Never commit secrets. Config comes from `VITE_*` env vars, and every variable is listed in `.env.example`.
