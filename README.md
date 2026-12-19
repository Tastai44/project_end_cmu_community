# CMU Explore

A social network for the Chiang Mai University community: posts and events, groups and group chats,
direct messages, notifications and hashtag communities. Users sign in with Google or with an email
and password.

This is the frontend. The backend is a separate ASP.NET Core (.NET 9) API:
[cmu-explore-api](https://github.com/Tastai44/cmu-explore-api).

**Status: in progress.** This started as my senior project for the Bachelor of Information Systems and
Network Engineering at Chiang Mai University, and I wrote all of its code. In 2026 I'm rebuilding its
foundations: auth, the data layer, and a new backend to replace Firebase.

## What it does

- **Feed**: posts with photos, likes, comments, shares and saved posts; loads more as you scroll.
- **Events and groups**: create and join them, with their own posts, members and covers.
- **Messages**: direct and group chats.
- **Notifications** for new posts, events and group posts, and for likes, comments and shares.
- **Communities**: hashtag pages with post counts and date filters.
- **Search** across people, posts, groups, events and hashtags.
- **Memories**: your posts from this day in earlier years.
- **Moderation**: users report content; admins review it on a report page.
- Light and dark mode, and layouts for phones, tablets and desktops.

## How it's built

| Area | Choice |
| --- | --- |
| UI | React 18, TypeScript (strict), Vite, Material UI 5 |
| Routing | React Router 7, with every page except Home lazy-loaded |
| Auth | Supabase Auth (Google and email/password), or a local demo mode when Supabase isn't configured |
| Data | A repository layer (`src/data`) with two implementations: the .NET API, or an in-browser IndexedDB store |
| Live updates | SignalR, when the app talks to the .NET API |

### Decisions worth knowing

- **One data contract, two backends.** Components call `api.*` from `src/data` and never touch storage
  directly. `src/data/api.ts` defines the `DataApi` contract, including the REST route each method maps to.
  `src/data/http` implements it against the .NET API. `src/data/local` implements it against IndexedDB,
  seeded with sample data. Setting `VITE_API_URL` switches between them, and the UI doesn't change.
- **Moving off Firebase in steps.** The original version used Firebase (Firestore, Storage and Auth) and the
  university's OAuth. I first moved every component behind the repository layer, then replaced Firebase Auth
  with Supabase Auth, then wrote the .NET API against the same contract. Each step left the app working.
- **Runs without any accounts.** Without Supabase keys it uses demo auth; without `VITE_API_URL` it keeps data
  in the browser. You can clone it and click through every screen in a minute.
- **Accessibility pass.** Keyboard access to every control, labels on icon-only buttons, visible focus,
  tap targets for touch screens, and AA colour contrast in both modes. The QA notes are in
  [QA_REPORT.md](QA_REPORT.md).

### Project structure

```
src/
  auth/        AuthService contract; Supabase and demo implementations
  data/        DataApi contract (api.ts); http/ (.NET API + SignalR) and local/ (IndexedDB + seed data)
  pages/       route screens
  components/  feature components; ui/ holds the shared design-system pieces
  hooks/       useCurrentUser, useImageUrls
  helper/      formatting, visibility rules, accessibility helpers
```

[CODEBASE_MAP.md](CODEBASE_MAP.md) has the detailed map.

## Design

- [Original Figma design](https://www.figma.com/file/52IWsetBYJCOCGVeSSWVlC/CMU_Community?type=design&node-id=158%3A568&mode=design&t=tcohuHgLakWr08Im-1)
- [Original project document](https://1drv.ms/b/s!Apiw4hvT5x_0g9VBHIGO_NjqfRZOJQ?e=eO0vky)

## Getting started

Requires Node.js 20 or later.

```sh
git clone https://github.com/Tastai44/project_end_cmu_community.git
cd project_end_cmu_community
npm install
cp .env.example .env.local   # optional; every value can stay empty
npm run dev                  # http://localhost:5173
```

With an empty `.env.local` the app runs entirely in your browser. Demo users: `alice@example.com`,
`bob@example.com`, `chai@example.com` and `admin@example.com`, all with password `password123`.
`admin` can open the Report page.

### Configuration

| Variable | Effect when set | When empty |
| --- | --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Real sign-in through Supabase | Demo auth: accounts live in the browser, and "Continue with Google" signs in a demo account |
| `VITE_API_URL` | Data lives in the .NET API (for example `http://localhost:8080/api`) | Data lives in this browser's IndexedDB |

To use the API, start it from the `cmu-explore-api` repo with `docker compose up -d --build`. With demo auth,
sign-in gets its token from the API's development-only `/api/dev/token` route, so the API must run in Development.

### Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run lint` | ESLint, with zero warnings allowed |
| `npx tsc --noEmit` | Type-check |
| `npm run build` | Type-check and build for production |

There are no automated tests yet; changes are checked with lint, the type-checker, a build and the running app.

### Temporary data store: what to know
All app data (posts, comments, likes, events, groups, chats, notifications, images) is stored in
**this browser's IndexedDB** and seeded with sample data on first run. It is **not shared**:
other browsers, devices and users can't see it, and clearing site data resets it to the seed.
To reset manually, clear site data for `localhost:5173` in DevTools (Application > Storage).

### Setting up Supabase Auth
1. Create a project at supabase.com. In **Project Settings > API** copy the Project URL and the
   `anon`/publishable key into `.env.local` (never the service-role key).
2. **Authentication > Sign In / Providers > Email**: enabled by default. "Confirm email" is on by
   default; the built-in mailer is rate-limited (a few emails/hour), so add custom SMTP for real use.
3. **Authentication > URL Configuration**: Site URL `http://localhost:5173`; Redirect URLs
   `http://localhost:5173/**` (add your production URL later). Sign-up confirmation, Google and
   password-reset links return to `/` and `/reset-password`.
4. **Google Cloud Console > APIs & Services**: configure the OAuth consent screen (External, add
   test users), then create an **OAuth client ID** of type *Web application* with
   Authorized JavaScript origin `http://localhost:5173` and Authorized redirect URI
   `https://<project-ref>.supabase.co/auth/v1/callback` (shown on Supabase's Google provider page).
5. Back in Supabase, **Providers > Google**: enable it and paste the Client ID and Client Secret.


## Author

Tastai Khianjai · [github.com/Tastai44](https://github.com/Tastai44)
