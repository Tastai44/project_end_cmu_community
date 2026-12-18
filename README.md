# CMU Explore

CMU Explore” is a social networking site developed for CMU people to use to socialize among users as a community. Users sign in with Google or with an email and password.

## Figma
<a href="https://www.figma.com/file/52IWsetBYJCOCGVeSSWVlC/CMU_Community?type=design&node-id=158%3A568&mode=design&t=tcohuHgLakWr08Im-1" target="_blank">Web Design</a>

## Document
<a href="https://1drv.ms/b/s!Apiw4hvT5x_0g9VBHIGO_NjqfRZOJQ?e=eO0vky" target="_blank">Website document</a>

## Features

- Content side
  - Post contents/events
  - Like
  - Comment
  - Share
  - Notify
- User side
  - Chatting (group chat)
  - Content feed
  - Create group
  - Create event

## Technologies
* React + TypeScript (Vite)
* MUI
* Supabase Auth (Google + email/password)
* Repository layer backed by the CMU Explore .NET API (`VITE_API_URL`) or, without it, an in-browser IndexedDB store

## Getting started

1. Clone the repo
   ```sh
   git clone https://git@github.com:Tastai44/project492.git
   ```
2. Install NPM packages
   ```sh
   npm install
   ```
3. (Optional) Configure Supabase: copy `.env.example` to `.env.local` and fill in
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   Without them the app runs in **demo auth** mode: accounts live in your browser,
   "Continue with Google" signs in a fake demo account, and password reset skips the email.
   Demo users: `alice@example.com`, `bob@example.com`, `chai@example.com`, `admin@example.com`
   (password `password123`; `admin` can open the Report page).
   (Optional) Use the .NET API: start it (in the `cmu-explore-api` repo, `docker compose up -d --build`) and set
   `VITE_API_URL=http://localhost:8080/api` in `.env.local`. Data then lives on the server (shared between browsers and users);
   with demo auth, sign-in gets its token from the API's development-only `/api/dev/token`.
4. Start
   ```sh
   npm run dev
   ```
   Open http://localhost:5173

Other scripts: `npm run lint`, `npx tsc --noEmit`, `npm run build`.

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

## Contact

Tastai Khianjai - tastthai.654@gmail.com
