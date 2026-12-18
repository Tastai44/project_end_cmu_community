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
| Data | `src/data` repository layer → `src/data/http` (.NET API, when `VITE_API_URL` is set; live updates via `@microsoft/signalr`) or `src/data/local` IndexedDB store |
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
| `src/App.tsx` | All routes. Pages other than Home load with `React.lazy` (a `PageLoader` shows in the content area meanwhile). `/login` and `/reset-password` are public; every other route uses a layout from `components/Layout` (`AppShell` includes `ProtectedRoute`). |
| `src/components/Layout/` | `navItems.ts` (`mainNavItems(uid, isAdmin)`: the single list of main destinations used by the top tabs, left sidebar, bottom bar and mobile menu), `BottomNav` (mobile bar below md: Home, Friends, Events, Groups, Menu), `AppShell` (top bar + content padded for the top and bottom bars), `FeedLayout` (3 columns: sidebar lg+, feed, widgets md+), `PageContainer`, `ProfileLayout` (cover header + tabs), `AdminOnly` (route guard for `/report`) |
| `src/components/NotAvailable.tsx` | "This group/event/page isn't available" card for missing items and non-admins |
| `src/auth/` | `types.ts` (`AuthService` contract), `supabaseAuth.ts`, `demoAuth.ts`, `index.ts` (chooses an implementation from env), `AuthContext.ts` (`useAuth`), `AuthProvider.tsx` |
| `src/data/` | `api.ts` (the `DataApi` contract, with REST route notes), `index.ts` (picks the implementation; exports `api`, `dataMode`, `initData`, `newId`, `setAccessTokenProvider`), `ids.ts` (`newId`), `http/` (`client.ts` fetch + bearer token + problem details, `changeFeed.ts` refresh scheduling, `liveUpdates.ts` SignalR client, `resource.ts` shared watches and patch diffs, `httpApi.ts` the implementation), `local/` (`store.ts` IndexedDB engine, `repositories.ts` implementation, `seed.ts` sample data and demo accounts) |
| `src/pages/` | Route screens: `HomeFeed` (10 posts per page, more load on scroll), `Saved` (`/saved`), `Notifications` (`/notifications`), `Messages` (`/messages`: direct + group conversations), `Search` (`/search?q=`: people, posts, groups, events, hashtags), `Settings` (`/settings`), `Memories` (`/memories`: your posts from this day in earlier years), `Members`, `Topics` (shown as "Communities"; hashtag cards with post counts and a date filter), `ReportContent` (admin), `Hashtag/`, `Events/`, `Group/`, `Profile/` (Blog, AboutMe, Friends, Collections, ShareContent), `Login.tsx`, `ResetPassword.tsx` |
| `src/components/` | Feature components (posts `MContainer/`, `Events/`, `Groups/`, `Chat/`, `GroupChat/`, `Profile/`, `Report/`, `TopBar/`, `RightSide/`, `Topics/`, `Members/`). They call `api.*` and never touch storage directly. |
| `src/components/ui/` | Shared design-system pieces (import from `components/ui`): `UserAvatar` (resolves its own photo URL, initials fallback), `SectionCard`, `PageHeader`, `EmptyState`/`ErrorState`, skeletons (`PostSkeleton`, `PostListSkeleton`, `ListSkeleton`, `CardGridSkeleton`), `PageLoader`, `NavRow`, and the popup-form parts `FormHeader` (title + close) and `FormActions` (Cancel/submit; pass `missing` to disable submit and say which fields are still needed) |
| `src/hooks/` | `useCurrentUser()` (live profile of the signed-in user + `isAdmin`), `useImageUrls()` (`urls`, `urlFor(fileName)`, kept current via `api.files.watchUrls`) |
| `src/components/Functions/` | `AddUnFriend.tsx` (`api.users.addFriend`/`removeFriend`), `NotificationFunction.tsx` (`createNoti`), `ResizeImage.tsx` |
| `src/components/MessageNotification.tsx` | `createMessageNoti` / `createGroupMessageNoti` → `api.*MessageNotifications.upsert` |
| `src/interface/` | DTO types shared by the UI and the data layer (`User`, `PostContent`, `Event`, `Group`, `Chat`, `Notification`) |
| `src/helper/`, `src/utils/` | Static lists (CMU locations, faculties), `SearchBar`, `textMatch.ts` (`containsText` case-insensitive search, `hashtagPath` encodes `#` in links; hashtags are stored with their `#`, so link with the stored value), `time.ts` (`timeLabel`, `parseDate`), `eventDate.ts` (`eventDate`, `eventOverlaps`, `localDateInput` for date-input defaults in local time), `dateRange.ts` (All/Today/This week/This month chips: `rangeBounds`, `inRange`), `notifications.ts` (visible list, mark read, `removeActionNotification`), `emoji.ts` (`emojiName`, `EMOTION_EMOJIS` from the generated `emojiList.ts`), `heic.ts` (loads `heic2any` on demand), `visibility.ts` (`canSeePost`), `Theme.tsx` (design tokens), `ColorModeProvider`/`ColorModeContext`, `styleBox` (popup styles, all built on one responsive `modalCard` base: never wider or taller than the screen), `ProtectedRoute` |

## 3. Auth flow

- **`AuthService`** (`src/auth/types.ts`): `getUser`, `onChange`, `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`,
  `sendPasswordReset`, `updatePassword`, `isRecoveryPending`, `signOut`, `getAccessToken` (bearer token for the API).
  - **Supabase** (`supabaseAuth.ts`): PKCE flow with `detectSessionInUrl`. Google and email-confirmation links return to `/`, and the
    password-reset link returns to `/reset-password` (the `PASSWORD_RECOVERY` event then allows `updateUser({ password })`).
  - **Demo** (`demoAuth.ts`, TEMPORARY): accounts in `localStorage["cmu-explore-demo-auth"]` with SHA-256-hashed passwords.
    Seed accounts are `alice|bob|chai|admin@example.com` with password `password123`. "Google" signs in the fixed `google.demo@example.com`
    account, and reset jumps straight to `/reset-password` without sending an email. Not secure; for local use only.
    With `VITE_API_URL`, `getAccessToken()` asks the API's development-only `POST /api/dev/token {email, uid}` for a token (cached until a
    minute before it expires); `uid` lets a demo account the server doesn't know get a profile. Supabase returns the session's `access_token`.
- **`AuthProvider`**: hands `authService.getAccessToken` to the data layer (`setAccessTokenProvider`), restores the session and, for a signed-in user, `ensureProfile()` (`api.users.ensureProfile`, `PUT /users/me` with the API) creates `users/{authUserId}` on first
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
| `users` | `uid` | `uids`, `excludeUid`, `sortByFirstNameDesc` | `ensureProfile` (`PUT /users/me`), `addFriend`/`removeFriend` (`/users/{id}/friends`, both sides), `savePost`/`unsavePost` (`/users/{id}/saved-posts/{postId}`) |
| `posts` | `id` | `owner`, `participant`, `groupId`, `hashTagTopic`, `date`, `dateFrom`/`dateTo` (calendar-date range; newest first) | `addLike`, `removeLike`, `addComment`, `setComments`, `addShare`, `addReport`; `remove` also deletes its notifications and removes it from users' `savedPosts` |
| `events` | `eventId` | `owner`, `topic`, `sort: "startDate"` | `addInterest`, `addShare`, `addReport`; `remove` also deletes its notifications |
| `groups` | `gId` | `member`, `hostId` | `addMembers`, `removeMember`; the host always stays a member (`update` re-adds them, `removeMember` ignores them); `remove` also deletes the group's posts (+ notifications), group chat and chat notifications |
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
- **HTTP API** (`http/`, used when `VITE_API_URL` is set, e.g. `http://localhost:8080/api`): the CMU Explore .NET API
  (`D:/Personal Projects/cmu-explore-api`). The server checks every permission and takes the caller from the token, so caller ids in
  inputs (`owner`, `likeBy`, `actionBy` …) are ignored. Differences from the local store, all inside `httpApi.ts`:
  - `update` fetches the item and sends only the **editable fields that changed** (`PATCH`). List fields in a whole-document patch become
    sub-route calls: `likes`/`interest` → like/unlike, `comments` → `PUT /posts/{id}/comments`, and removed `shareUsers`/`reportPost`/
    `reportEvent` entries → `DELETE …/shares/{id}` / `…/reports/{id}` (those entries carry the server's `id`). `groupName` on posts is
    derived by the server, so EditGroup's rename loop is a no-op there.
  - `users.create` and `ensureProfile` are `PUT /users/me` (the profile is created from the token). Deleting users, conversations and
    chat notifications isn't offered (it rejects).
  - `watch*` is live: `liveUpdates.ts` connects to the API's SignalR hub (`/api/hubs/changes`, token as `?access_token=`), which
    sends `changed(tables)` after every write; watches reading those tables re-run their GET. While the hub is unreachable (or the user is
    signed out) watches poll every 5 s instead; when connected, a 60 s safety-net poll remains. They also refresh when the tab becomes
    visible, when the hub (re)connects, and right after this tab writes. Nothing is fetched while the tab is hidden. Identical watches
    share one request, a listener fires only when the JSON result changes, and overlapping refreshes of a watch run in order.
    The hub connection closes 10 s after the last watch ends.
  - `initData()` does nothing: the API migrates and seeds itself (Development). Seed ids are the same as `local/seed.ts`.
- Uploaded file names pass through `removeSpacesBetweenWords` (`components/Profile/imageFile.ts`), which keeps only letters, digits and
  `. _ - ( ) ~ +` (other characters become `x` + hex code), so names are valid on the API and in URLs.

## 5. Data model

```
User { uid*, email, firstName, lastName, username, userRole('user'|'admin'), faculty, year, aboutMe, instagram,
       profilePhoto, coverPhoto (file names), isActive, friendList: {friendId, createdAt}[], savedPosts?: {postId, savedAt (ISO)}[], createdAt }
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
  `--app-shadow-menu` (menus, floating windows), `--app-focus-ring`, `--app-on-primary` (text on a purple fill: white in light mode, near-black in dark mode, where white is only 3.1:1; use `primary.contrastText`), `--app-primary-text` (purple for text on `--app-primary-soft`, at least 4.5:1 in both modes; icons may keep `primary.main`).
- **States:** keyboard focus shows a purple ring (`.Mui-focusVisible` and `:focus-visible` on links/buttons); never remove outlines.
  `prefers-reduced-motion` disables animations. `AppShell` starts with a "Skip to main content" link (to `main#main-content`); the feed side columns are named `aside` landmarks.
  Every route sets the tab title via `helper/pageTitle.ts` (add new routes there). On touch screens icon buttons are at least 40×40 (theme), and hover-only controls also show under `(hover: none)`.
  Icon-only buttons need an `aria-label`; a clickable element that is not a button uses `helper/a11y.ts` `clickableProps` (role, Tab focus, Enter/Space); `visuallyHidden` there hides text visually but keeps it for screen readers. Each page has one `<h1>` (Home's is visually hidden). Tap targets are at least 24px tall, including text links on their own line.
  `QA_REPORT.md` lists what the Phase 7 QA pass covered and what still needs a manual pass.
  A failed user action shows `PopupAlert("Couldn't … Please try again.", "error")` besides logging; background updates (notifications, mark read) only log. Sign-in and password reset show errors inline in an `Alert`. Content that is loading shows a skeleton from `components/ui`; the blocking
  `Loading` overlay is only for actions in progress (saving, uploading, signing in). Empty lists show `EmptyState`.
  **Never hardcode colors.** Use palette paths in `sx` (`"text.secondary"`, `"primary.main"`) or `var(--app-*)`, which also works in `style={{}}`.
  Fixed accent colors are only used where they're the same in both modes (shortcut icons, composer icons from `utils/accents.ts`, the green "Create new account" button, the black photo stage and photo-count overlay).
- **Dark mode:** `useColorMode()` (`utils/ColorModeContext`). The toggle is in the account menu (`TopBar/UserMenu`) and the mobile Menu drawer (`TopBar/SmallMenu`, opened from the bottom bar).
  The choice is saved in `localStorage["cmu-explore-color-mode"]`; the default follows the OS.
- `themeApp` (light theme) is still exported only for `themeApp.breakpoints.*`, which many components use. Don't read colors from it.
- **Responsive layout:** below md (900px) the top bar shows logo, search, chats, messages and notifications, and `BottomNav` handles
  navigation; md+ shows the center tabs; the right widget column appears at md and the left sidebar at lg (1200px).
  New destinations go in `Layout/navItems.ts` only. The route for Communities is still `/topics`.
- **Key components:** `Navigation` (top bar), `TopBar/PageIcons` (center tabs), `LeftSide` (profile, destinations, your groups), `RightSide/RightContainer`
  (widgets built from real data: upcoming events, people you may know (by mutual friends), trending communities (hashtag counts of posts you can see),
  contacts → 1:1 chat, group chats, suggested public groups) + `UserCard`, `ui/NavRow` (sidebar/menu row), `MContainer/ComposerBar` (composer row), `MContainer/MContainer` (post card: relative time via `helper/time.ts` `timeLabel`, `PhotoGrid` 1/2/3/4+ layout, "See more" captions, options menu shows Save for everyone, Edit/Delete for the owner, Report for others), `MContainer/Content` (post dialog: photo stage +
  side panel), `MContainer/CommentContent` (comment bubble), `Chat/*` and `GroupChat/*` (Messenger-style window, `styleBoxChat`),
  `Layout/ProfileLayout` (loads the profile once via `hooks/useUser`; unknown id shows `NotAvailable`) + `Profile/ProCoverImage` + `ProfileInfo` (avatar, friend avatars, Edit profile / Add friend / Friends menu with Unfriend / Message) + `pages/Profile/TabLink` (profile header);
  `Profile/EditProfile` (dialog, full screen on phones, required names), `Profile/ProfileSidebar` (Intro, Photos, Friends previews on the Posts tab), `Profile/profileFacts`, `Profile/imageFile` (shared image picking, HEIC conversion), `Profile/FriendCard`;
  posts and photos on a profile go through `helper/visibility.ts` `canSeePost` (owner, Public, or Friend posts for friends), `pages/Login.tsx`.
- **Other pages (Phase 5):** Events, Groups, Members, Communities and Reports use `PageHeader` + a search field + filter chips + a card grid or list (`Events/EventCard`, `Groups/GroupCard`, `Members/MemberCard`).
  Event and group detail pages: cover + overlapping title card (`Events/CoverPhoto`, `Groups/CoverPhoto`), then a 2-column grid on md+ (side cards `DetailCard`/`Host`/`InterestedContainer`, or `AboutGroup`/`Host`/`Groups/Members`) that stacks on phones.
  Group posts use Posts / Shared / Reported (host only) chips. Notification rows are shared by the bell menu and `/notifications` (`Notifications/NotificationItems`).
  Popup forms (create/edit event, group, post) use `FormHeader`/`FormActions` and mark required fields; event forms also check the end is after the start.

## 7. Risks and limitations

- **Temporary store:** data is per browser and per profile. There is no cross-device or cross-user sharing (two accounts can only interact if both
  sign in in the same browser), clearing site data resets it, and there is no server-side validation or permission checking.
- **Demo auth is not secure.** It exists only so the app runs before Supabase is configured.
- **Supabase user ids** (UUIDs) key the local `users` table. When the real backend arrives, it must create a profile for each Supabase user (or keep `ensureProfile`).
- With Supabase "Confirm email" on, sign-up requires clicking the email link before logging in, and the built-in mailer is rate-limited.
  PKCE reset links must be opened in the same browser that requested them.
- `localStorage["user"]` is a cache, not a credential. Real authorization must happen in the future API (verify the Supabase JWT).
- Remaining quirks from the original code: comment edit/delete and report approval remove items by array index (safe
  because the index comes from the same live list); mixed date formats (locale strings plus ISO). Notifications don't
  record which comment or share they belong to, so undoing one (`helper/notifications.ts` `removeActionNotification`)
  removes that person's matching notification created closest in time; the real API should store the comment/share id.
- Bundle: Home is in the main chunk (~717 kB, ~219 kB gzipped); every other page is `React.lazy` in `App.tsx`, and
  the share/member popups (data grid) and the HEIC converter (`helper/heic.ts`, ~1.35 MB) download only when used.
  Vite still warns because those two lazy chunks and the main chunk are over 500 kB; nothing large loads up front.
  Emoji come from `helper/emojiList.ts`, generated by `node scripts/generate-emoji-list.mjs` (only the
  "Smileys & Emotion" group the picker offers); never import `emoji-datasource-facebook` in app code (1.3 MB).
