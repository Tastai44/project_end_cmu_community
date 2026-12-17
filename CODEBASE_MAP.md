# Codebase Map: CMU Explore

> **Post-migration** (branch `updateCode`). CMU OAuth and Firebase have been removed. Auth is Supabase (with a
> local demo fallback). Data goes through a repository layer backed by a **temporary** IndexedDB store.
> Keep this file up to date when auth, the data layer, routes or the data model change.

## 1. Tech stack and commands

| | |
|---|---|
| Type | Client-only SPA. No backend in this repo; a .NET HTTP API is planned to replace the temporary store. |
| Language | TypeScript 5 (strict, `noUnusedLocals`/`noUnusedParameters`) |
| Framework | React 18 + Vite 8 + react-router-dom 7. `vite.config.ts` aliases `@mui/icons-material/<Icon>` to its `esm/` build (Vite 8 CJS interop breaks the default icon imports otherwise). |
| UI | MUI 5, Emotion, notistack toasts via `components/PopupAlert.tsx`. Facebook-style layout, CMU purple brand color, light/dark mode (see §6). |
| Auth | `@supabase/supabase-js` v2 (Google + email/password), or local demo auth when unconfigured |
| Data | `src/data` repository layer → `src/data/local` IndexedDB store (temporary) |
| Tests | None. Verify with lint, tsc, build and by running the app. |

```sh
npm install
npm run dev        # http://localhost:5173
npm run lint       # eslint, --max-warnings 0
npx tsc --noEmit
npm run build      # tsc && vite build
```
Env (see `.env.example`; put values in `.env.local`, which is gitignored): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
If either is missing, **demo auth** is used.

## 2. Folders

| Path | Contents |
|---|---|
| `src/main.tsx` | Runs `initData()` (loads or seeds the store), then renders `ColorModeProvider` (MUI theme + CssBaseline) → BrowserRouter → SnackbarProvider → `AuthProvider` → `App` |
| `src/App.tsx` | All routes. `/login` and `/reset-password` are public; every other route uses a layout from `components/Layout` (`AppShell` includes `ProtectedRoute`). |
| `src/components/Layout/` | `AppShell` (top bar + offset content), `FeedLayout` (3 columns: shortcuts lg+, feed, contacts md+), `PageContainer`, `ProfileLayout` (cover header + tabs), `AdminOnly` (route guard for `/report`) |
| `src/components/NotAvailable.tsx` | "This group/event/page isn't available" card for missing items and non-admins |
| `src/auth/` | `types.ts` (`AuthService` contract), `supabaseAuth.ts`, `demoAuth.ts`, `index.ts` (chooses an implementation from env), `AuthContext.ts` (`useAuth`), `AuthProvider.tsx` |
| `src/data/` | `api.ts` (the `DataApi` contract, with REST route notes), `index.ts` (exports `api`, `initData`, `newId`), `local/` (`store.ts` IndexedDB engine, `repositories.ts` implementation, `seed.ts` sample data and demo accounts) |
| `src/pages/` | Route screens: `HomeFeed`, `Members`, `Topics`, `ReportContent` (admin), `Hashtag/`, `Events/`, `Group/`, `Profile/` (Blog, AboutMe, Friends, Collections, ShareContent), `Login.tsx`, `ResetPassword.tsx` |
| `src/components/` | Feature components (posts `MContainer/`, `Events/`, `Groups/`, `Chat/`, `GroupChat/`, `Profile/`, `Report/`, `TopBar/`, `RightSide/`, `Topics/`, `Members/`). They call `api.*` and never touch storage directly. |
| `src/components/ui/` | Shared design-system pieces (import from `components/ui`): `UserAvatar` (resolves its own photo URL, initials fallback), `SectionCard`, `PageHeader`, `EmptyState`/`ErrorState`, skeletons (`PostSkeleton`, `PostListSkeleton`, `ListSkeleton`, `CardGridSkeleton`) and `PageLoader` |
| `src/hooks/` | `useCurrentUser()` (live profile of the signed-in user + `isAdmin`), `useImageUrls()` (`urls`, `urlFor(fileName)`, kept current via `api.files.watchUrls`) |
| `src/components/Functions/` | `AddUnFriend.tsx` (`api.users.addFriend`/`removeFriend`), `NotificationFunction.tsx` (`createNoti`), `ResizeImage.tsx` |
| `src/components/MessageNotification.tsx` | `createMessageNoti` / `createGroupMessageNoti` → `api.*MessageNotifications.upsert` |
| `src/interface/` | DTO types shared by the UI and the data layer (`User`, `PostContent`, `Event`, `Group`, `Chat`, `Notification`) |
| `src/helper/`, `src/utils/` | Static lists (CMU locations, faculties), `SearchBar`, `textMatch.ts` (`containsText` case-insensitive search, `hashtagPath` encodes `#` in links), `Theme.tsx` (design tokens), `ColorModeProvider`/`ColorModeContext`, `styleBox` (modal styles), `ProtectedRoute` |

## 3. Auth flow

- **`AuthService`** (`src/auth/types.ts`): `getUser`, `onChange`, `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`,
  `sendPasswordReset`, `updatePassword`, `isRecoveryPending`, `signOut`.
  - **Supabase** (`supabaseAuth.ts`): PKCE flow with `detectSessionInUrl`. Google and email-confirmation links return to `/`, and the
    password-reset link returns to `/reset-password` (the `PASSWORD_RECOVERY` event then allows `updateUser({ password })`).
  - **Demo** (`demoAuth.ts`, TEMPORARY): accounts in `localStorage["cmu-explore-demo-auth"]` with SHA-256-hashed passwords.
    Seed accounts are `alice|bob|chai|admin@example.com` with password `password123`. "Google" signs in the fixed `google.demo@example.com`
    account, and reset jumps straight to `/reset-password` without sending an email. Not secure; for local use only.
- **`AuthProvider`**: restores the session and, for a signed-in user, `ensureProfile()` creates `users/{authUserId}` on first
  login (name taken from provider metadata or the email prefix) or sets `isActive: true`. It then writes the **session cache**
  `localStorage["user"] = { uid, firstName, lastName, email }`, which ~50 components read synchronously via
  `JSON.parse(localStorage.getItem("user"))`. It removes the cache on sign-out. `signOut()` also sets `isActive: false`.
- **`ProtectedRoute`**: shows `Loading` while `status === "loading"`, redirects to `/login` when there is no user, otherwise renders children.
- **`Login.tsx`** has sign-in, sign-up and reset modes, plus "Continue with Google". It redirects to `/` once a user exists.
- **Roles:** `users.userRole === "admin"` unlocks `/report`, guarded by `AdminOnly` in the UI. The future API must enforce it as well.

## 4. Data layer

`api` (`src/data/index.ts`) implements `DataApi` (`src/data/api.ts`). Every resource has
`list(filter)`, `get(id)`, `watch(filter, cb)`, `watchOne(id, cb)`, `create`, `update(id, patch)` and `remove(id)`, plus sub-resource methods:

| Resource (`api.x`) | id field | Filters | Extra methods (REST mapping) |
|---|---|---|---|
| `users` | `uid` | `uids`, `excludeUid`, `sortByFirstNameDesc` | `addFriend`/`removeFriend` (`/users/{id}/friends`, both sides) |
| `posts` | `id` | `owner`, `participant`, `groupId`, `hashTagTopic`, `date`, `dateFrom`/`dateTo` (calendar-date range; newest first) | `addLike`, `removeLike`, `addComment`, `setComments`, `addShare`, `addReport`; `remove` also deletes its notifications |
| `events` | `eventId` | `owner`, `topic`, `sort: "startDate"` | `addInterest`, `addShare`, `addReport`; `remove` also deletes its notifications |
| `groups` | `gId` | `member`, `hostId` | `addMembers`, `removeMember`; `remove` also deletes the group's posts (+ notifications), group chat and chat notifications |
| `messages` (1:1) | `conversationId` | `participant` | `send(sender, receiver, content)` finds or creates the conversation |
| `groupMessages` | `conversationId` | `participant`, `groupId` | `send(groupId, members, content)`, `addParticipants` |
| `notifications` | `notiId` | `receiverId`, `contentId` | `removeByContent` |
| `messageNotifications` / `groupMessageNotifications` | `notiId` | `receiverId` (+`groupId`) | `upsert` (one per sender→receiver/group) |
| `files` | file name | – | `upload(name, blob)`, `listUrls()`, `watchUrls(cb)` (fires now and after every upload). Each URL contains the file name; prefer `useImageUrls().urlFor(name)`, which also returns undefined for an empty name |

- `create` keeps an id the caller supplies (`newId()` from `src/data`); otherwise it generates one.
- `watch*` callbacks fire asynchronously, once immediately and then on every change to that table (including from other tabs via `BroadcastChannel`).
  **Never put a watched state variable in the same effect's dependency list**, or it causes an endless resubscribe loop.
- **Local store** (`local/store.ts`): IndexedDB database `cmu-explore-temp`. Object store `tables` holds one entry per table (the whole table),
  and `files` holds image Blobs exposed as `blob:` URLs with a `#<name>` fragment. Tables are kept in memory and the whole table is rewritten on each write.
- **Seed** (`local/seed.ts`): 4 users (admin = `seed-admin`), 5 posts (one in a group, one Friends-only), 1 event, 1 group, a 1:1 chat,
  a group chat, 1 notification, and SVG avatars/covers. It is applied only when the database is empty.
- **Swapping to the .NET API:** add `src/data/http/` implementing `DataApi` (the routes are noted in `api.ts`; implement `watch*` by polling or
  SignalR), then export it from `src/data/index.ts`. `initData()` can become a no-op. No UI changes are needed.

## 5. Data model

```
User { uid*, email, firstName, lastName, username, userRole('user'|'admin'), faculty, year, aboutMe, instagram,
       profilePhoto, coverPhoto (file names), isActive, friendList: {friendId, createdAt}[], createdAt }
Post { id*, owner→uid, caption, hashTagTopic('#tag'), status('Public'|'Friend'|'Private'), photoPost: fileName[], emoji,
       location, groupId?→gId, groupName?, likes: {likeBy, createdAt}[], comments: {id, text, author→uid, createdAt, updateAt?}[],
       shareUsers: {shareBy, shareTo, status, createdAt}[], reportPost: {uid, postId, reason, createAt}[], participants: uid[],
       createAt (locale str), date ('M/D/YYYY'), dateCreated (ISO, used for sort) }
EventPost { eventId*, owner→uid, title, startDate/Time, endDate/Time, location, topic, ageRage, details, status, coverPhoto,
       interest: {interestBy, createdAt}[], shareUsers[], reportEvent: {reportBy, eventId, reason, createAt}[], participants?, createAt, dateCreated }
IGroup { gId*, groupName, hostId→uid, members: uid[], status, details, coverPhoto, createAt, dateCreated }
Message { conversationId*, senderId, participants: [uid, uid], content: {message, photoMessage[], emoji, senderId, receiverId}[], createAt (ISO), timestamp }
GroupMessage { conversationId*, receiverId→gId, participants: uid[], content[], createAt, timestamp }
INoti { notiId*, contentId→post/event id, actionMessage, actionBy→uid, actionTo?, receiverId: uid[], isRead, status, createAt (ISO), dateCreated }
IMessageNoti { notiId*, conversationId, message, senderId, receiverId, isRead, createAt, dateCreated }
IGroupMessageNoti { notiId*, conversationId, groupId, senderId, receiverId: uid[], message, isRead, createAt, dateCreated }
```
Relationships are by id string only. Deletes cascade as noted in §4 (the future API should do the same server-side). `Post.groupName` is a copy of the group name; `EditGroup` keeps it in sync on rename.

## 6. UI and theming

- **Tokens:** `src/utils/Theme.tsx` `buildTheme(mode)` defines the palette for light and dark (Facebook neutrals, primary `#8E51E2`,
  or `#A97BF0` in dark mode), the system font stack, a type scale (h1–h6, subtitle, body1 15px, body2 13px, caption), `radius`
  (card 12, control 8, pill) and card/menu shadows. CssBaseline emits the same values as CSS variables:
  `--app-primary`, `--app-primary-dark`, `--app-primary-soft`, `--app-bg`, `--app-paper`, `--app-text`, `--app-text-secondary`,
  `--app-divider`, `--app-surface` (inputs, bubbles), `--app-surface-hover`, `--app-surface-strong` (secondary buttons), `--app-shadow`,
  `--app-shadow-menu` (menus, floating windows), `--app-focus-ring`.
- **States:** keyboard focus shows a purple ring (`.Mui-focusVisible` and `:focus-visible` on links/buttons); never remove outlines.
  `prefers-reduced-motion` disables animations. Content that is loading shows a skeleton from `components/ui`; the blocking
  `Loading` overlay is only for actions in progress (saving, uploading, signing in). Empty lists show `EmptyState`.
  **Never hardcode colors.** Use palette paths in `sx` (`"text.secondary"`, `"primary.main"`) or `var(--app-*)`, which also works in `style={{}}`.
  Fixed accent colors are only used where they're the same in both modes (shortcut/composer icons, the green "Create new account" button, the black photo stage).
- **Dark mode:** `useColorMode()` (`utils/ColorModeContext`). The toggle is in the account menu (`TopBar/UserMenu`) and the mobile drawer (`TopBar/SmallMenu`).
  The choice is saved in `localStorage["cmu-explore-color-mode"]`; the default follows the OS.
- `themeApp` (light theme) is still exported only for `themeApp.breakpoints.*`, which many components use. Don't read colors from it.
- **Key components:** `Navigation` (top bar), `TopBar/PageIcons` (center tabs), `LeftSide` (shortcuts), `RightSide/RightContainer` + `UserCard`
  (contacts), `MContainer/ComposerBar` (composer row), `MContainer/MContainer` (post card), `MContainer/Content` (post dialog: photo stage +
  side panel), `MContainer/CommentContent` (comment bubble), `Chat/*` and `GroupChat/*` (Messenger-style window, `styleBoxChat`),
  `Profile/ProCoverImage` + `ProfileInfo` + `pages/Profile/TabLink` (profile header), `pages/Login.tsx`.
- Pages not listed (events, groups list, topics, reports, members, forms in modals) keep their original structure and inherit the theme and tokens.

## 7. Risks and limitations

- **Temporary store:** data is per browser and per profile. There is no cross-device or cross-user sharing (two accounts can only interact if both
  sign in in the same browser), clearing site data resets it, and there is no server-side validation or permission checking.
- **Demo auth is not secure.** It exists only so the app runs before Supabase is configured.
- **Supabase user ids** (UUIDs) key the local `users` table. When the real backend arrives, it must create a profile for each Supabase user (or keep `ensureProfile`).
- With Supabase "Confirm email" on, sign-up requires clicking the email link before logging in, and the built-in mailer is rate-limited.
  PKCE reset links must be opened in the same browser that requested them.
- `localStorage["user"]` is a cache, not a credential. Real authorization must happen in the future API (verify the Supabase JWT).
- Remaining quirks from the original code: comment edit/delete and report approval remove items by array index (safe
  because the index comes from the same live list); mixed date formats (locale strings plus ISO). Deleting a *comment*
  removes all notifications for that post (keyed by content id, not by action). A group host can remove themselves
  from the member list. The Messages menu owns the chat windows it opens (`TopBar/MessageNoti`), so closing the menu
  doesn't close the chat.
- The bundle is ~3.8 MB (emoji data). Vite warns about chunk size; this predates the migration.
