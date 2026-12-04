# Codebase Map: CMU Explore

> Snapshot of commit `e9c8e52` (branch `updateCode`). **Pre-migration:** this describes the code
> while it still uses Firebase and CMU OAuth. Update this file when the auth/data layer changes.

## 1. Tech stack and commands

| | |
|---|---|
| Type | Client-only SPA. There is **no backend or API server** in this repo. The browser talks to Firebase directly. |
| Language | TypeScript 5 (strict, `noUnusedLocals`/`noUnusedParameters` on) |
| Framework | React 18 + Vite 4 + react-router-dom 6 (`BrowserRouter`) |
| UI | MUI 5 (`@mui/material`, `icons`, `lab`, `x-date-pickers`, `x-data-grid`), Emotion, notistack (toasts via `components/PopupAlert.tsx`) |
| Data/auth | Firebase JS SDK v9 (modular): Auth, Firestore, Storage. RTDB is initialised but never used. |
| Other | `heic2any` (HEIC→JPG), `emoji-datasource-facebook`, `dayjs`/`date-fns`, `axios` (CMU OAuth only) |
| Tests | **None.** There is no test runner configured. |

```sh
npm install        # FAILS today: "@mui/lab": "latest" resolves to v9 (needs MUI 9). Pin to 5.0.0-alpha.170.
npm run dev        # vite dev server
npm run lint       # eslint, --max-warnings 0 (passes at baseline)
npx tsc --noEmit   # FAILS at baseline: TS2688 from the @types/firebase stub package (only error)
npm run build      # = tsc && vite build, so it fails because of the tsc error above. `npx vite build` alone succeeds.
```
`package-lock.json` is gitignored, so installs aren't reproducible. There are no `.env` files in the repo.

## 2. Folders

| Path | Contents |
|---|---|
| `src/main.tsx` | Root: ThemeProvider → StrictMode → BrowserRouter → SnackbarProvider → `App` |
| `src/App.tsx` | All routes, with layout inlined per route (LeftSide / centre / RightContainer columns). Every route except `/login` and `/callback` is wrapped in `ProtectedRoute`. |
| `src/pages/` | Route-level screens: `HomeFeed`, `Members`, `Topics`, `ReportContent` (admin), `Hashtag/`, `Events/` (list, detail), `Group/` (list, detail), `Profile/` (Blog, AboutMe, Friends, Collections, ShareContent, TabLink), `Login.tsx` (**active** login), `Login/Login.tsx` (CMU login, **not routed**), `OauthRedirect.tsx` (CMU callback, routed at `/callback`) |
| `src/components/` | Feature components. Most of them query Firestore directly. `MContainer/` = posts (create/edit/view/comment/share), `Events/`, `Groups/`, `Chat/` (1:1), `GroupChat/`, `Profile/`, `Report/` (report posts/events, admin review), `TopBar/` (notifications, chat list, search, menus), `RightSide/` (friends/groups sidebar), `Topics/`, `Members/` |
| `src/components/Functions/` | Shared helpers: `AddUnFriend.tsx` (friend/unfriend), `NotificationFunction.tsx` (`createNoti`), `ResizeImage.tsx` |
| `src/components/MessageNotification.tsx` | `createMessageNoti`, `createGroupMessageNoti` |
| `src/config/` | `firebase.tsx` (init, **hard-coded config/API key**), `data.json` (unused schema notes) |
| `src/api/AccessToken.tsx` | CMU OAuth: exchange code via `VITE_BASE_URL`, fetch CMU basic info via `VITE_GETUSER_URL` |
| `src/interface/` | TS types: `User`, `PostContent`, `Event`, `Group`, `Chat`, `Notification`, `ProtectedRouteProps` |
| `src/helper/` | Static lists (`CMULocations`, `Faculties`), `SearchBar`, `ImageLastName` (valid extensions), `UserExample.tsx` (unused CMU sample payload) |
| `src/utils/` | `ProtectedRoute`, `Theme`, `styleBox` |
| `src/rules.json` | Unused Firebase RTDB rules |
| `public/images/`, `src/assets/` | Logos and the login illustration |

## 3. Auth flow (current)

There are two login implementations:

1. **Active: `/login` → `src/pages/Login.tsx`.** Firebase `signInWithEmailAndPassword`. On success it writes
   `localStorage.user = JSON.stringify(auth.currentUser)`, then looks up `users where uid == user.uid`. It sets
   `isActive: true`, or creates a profile doc with placeholder names. There's **no sign-up UI, no Google, and no
   password reset.** Accounts must have been created in the Firebase console.
2. **CMU OAuth (dormant but reachable).** `pages/Login/Login.tsx` (import commented out in `App.tsx`) redirects to
   `VITE_OAUTH?client_id=VITE_OAUTH_CLIENT_ID&redirect_uri=VITE_CLIENT_ENDPOINT/callback`. `/callback` →
   `OauthRedirect.tsx` → `api/AccessToken.tsx` (backend `VITE_BASE_URL/getToken/:code` is not in this repo) → CMU
   `basicinfo`. Here `uid = SHA-256(student_id || cmuitaccount)`. It writes `localStorage.user = {uid, firstName, lastName}`
   and upserts `users`.

**Session handling:** the only session is `localStorage["user"]`. About 50 components do
`JSON.parse(localStorage.getItem("user"))` and use `userInfo.uid` (some also use `firstName`/`lastName`).
Firebase's own auth session is **not** consulted after login.
**Protected routes:** `utils/ProtectedRoute.tsx` redirects to `/login` if `localStorage.user` is missing. The
`onAuthStateChanged` code is commented out.
**Logout:** `components/Navigation.tsx` `handleLogout` sets `isActive:false`, calls `signOut(auth)`, removes
`localStorage.user`, and navigates to `/login`.
**Roles:** `users.userRole === "admin"` unlocks the `/report` page and moderation. This is checked only on the client.

## 4. Firebase usage

`src/config/firebase.tsx` exports `auth`, `db` (RTDB, unused), `dbFireStore`, `storage`. **70 files** import
Firebase. That's roughly 161 `collection()`, 68 `onSnapshot` (real-time listeners), 69 `getDocs`, 49 `updateDoc`,
16 `deleteDoc`, 11 `setDoc`, 18 `arrayUnion`, 12 `uploadBytes`, and 24 `listAll`+`getDownloadURL`.

### 4a. Cross-cutting patterns (apply to most files)
- **Current user's profile:** `onSnapshot(query(users, where("uid","==",userInfo.uid)))`. This is copy-pasted in about 40 components.
- **Images:** uploads go to `Images/<prefix>_<uid><fileName>`. The prefixes are `post_`, `event_`, `group_`, `chat_`, `groupChat_`, and none for profile/cover.
  Only the *file name* is stored in Firestore. To display images, **25 components each `listAll('/Images')`, download
  every URL in the bucket**, then do `imageUrls.find(u => u.includes(fileName))` (59 call sites).
- **IDs:** for `posts`, `events`, `groups`, `notifications`, `messages`, `groupMessages` and the noti collections, the doc ID equals the id field
  (`id`/`eventId`/`gId`/`notiId`/`conversationId`). For `users`, the doc ID is random and the `uid` field is the key (always queried by `where`).
- **Timestamps:** `serverTimestamp()` in `createAt`/`dateCreated` (Firestore `Timestamp` type in `interface/Chat.tsx` and
  `Notification.tsx`), plus locale strings (`createAt`, `date` = `M/D/YYYY`).
- Arrays are embedded in docs and mutated with `arrayUnion` or read-modify-write: likes, comments, shares, reports, friends, members, interest.

### 4b. Per-file table (C=create, R=read, L=live listener, U=update, D=delete, S=storage)

| File | Collections / paths | Does |
|---|---|---|
| `config/firebase.tsx` | – | SDK init. Hard-coded config. |
| `pages/Login.tsx` | users | Auth sign-in, R/U/C user profile |
| `pages/OauthRedirect.tsx` | users | CMU callback, R/U/C user profile |
| `utils/ProtectedRoute.tsx` | – | `onAuthStateChanged` import commented out |
| `components/Navigation.tsx` | users, groups, notifications, messageNotifications, groupMessageNotications, S | L badges/counts, U isActive, `signOut`, S listAll |
| `pages/HomeFeed.tsx` | posts (orderBy dateCreated), users | L feed with Public/Friend/own filter |
| `pages/Topics.tsx`, `components/Topics/TopicContainer.tsx` | posts, users, S | L/R posts by `hashTagTopic` |
| `pages/Hashtag/Hashtag.tsx` | posts, events, users | L by hashtag/topic |
| `pages/Members.tsx`, `Members/MemberCard.tsx` | users, S | L all users (orderBy firstName), add friend |
| `pages/Profile/{Blog,Collections,AboutMe,Friends}.tsx` | users, posts, events, S | L profile, own posts/events, `uid in [...]` for friends |
| `pages/Profile/ShareContent.tsx` | users, posts, events, notifications | R/U/D shared items |
| `components/Profile/{ProfileInfo,ProLeftside,ProCoverImage,EditProfile,FriendCard}.tsx` | users, S | L/U profile, S upload profile/cover photo |
| `components/Functions/AddUnFriend.tsx` | users | U friendList on both users |
| `components/MContainer/CreatePost.tsx`, `Groups/CreateGroupPost.tsx` | posts, users, S | C post, S upload |
| `components/MContainer/EditPost.tsx` | posts, users, S | U post, S upload |
| `components/MContainer/MContainer.tsx` | posts, users, notifications, S | like/unlike (U), D post + its noti |
| `components/MContainer/Content.tsx`, `CommentContent.tsx` | posts, users, notifications | post modal: C/U/D comments (array), likes |
| `components/MContainer/ShareCard.tsx` | posts, events, groups, users | U `shareUsers` (arrayUnion) |
| `components/MContainer/PostForm.tsx`, `Events/EventCard.tsx`, `Events/ShareEvent.tsx`, `Groups/Members.tsx`, `LeftSide.tsx`, `RightSide/UserCard.tsx` | users, S | R/L user + S listAll |
| `components/Functions/NotificationFunction.tsx` | notifications | C noti (`receiverId: string[]`) |
| `components/TopBar/NotificationList.tsx` | notifications, posts, events, users | L, U isRead |
| `pages/Events/{Events,EventDetail}.tsx` | events (date range, orderBy startDate), users, S | L events |
| `components/Events/{AddEvent,EditEvent,CoverPhoto,Host,InterestedContainer}.tsx` | events, users, S | C/U/D event, `interest` arrayUnion |
| `pages/Group/{Groups,GroupDetails}.tsx` | groups (`members array-contains`), posts (`groupId`), users, S | L groups/group posts |
| `components/Groups/{AddGroup,EditGroup,AddMembers,DeleteMember,CoverPhoto}.tsx` | groups, users, groupMessages, S | C/U/D group, members |
| `components/Chat/{ChatBox,MessageBody}.tsx` | messages, users, S | L conversation (`participants array-contains`), C/U message (read all docs to find conversation) |
| `components/GroupChat/{GroupChatBox,MessageBody}.tsx` | groupMessages, groups, users, S | same as above for groups |
| `components/MessageNotification.tsx` | messageNotifications, groupMessageNotications | upsert message notis (scans whole collection) |
| `components/TopBar/{ChatLists,NotiCard,GroupNotiCard,MessageNoti}.tsx` | users, groups, message notis | L, U isRead |
| `components/TopBar/SearchContent.tsx` | posts, groups | L, client-side search |
| `components/RightSide/RightContainer.tsx` | users, groups | L friends and groups |
| `pages/ReportContent.tsx`, `components/Report/*` | posts, events, users, notifications, S | admin: L reported items, U `reportPost`/`reportEvent` (arrayUnion), D post/event |

**Collections:** `users`, `posts`, `events`, `groups`, `notifications`, `messages`, `groupMessages`,
`messageNotifications`, `groupMessageNotications` (sic, misspelt, so keep the name if you migrate data).
**Storage:** a single flat folder `Images/`. **RTDB:** none used.

## 5. Data model

```
User { uid*, email, firstName, lastName, username?, userRole('user'|'admin'), faculty, year, aboutMe, instagram,
       profilePhoto, coverPhoto (file names), isActive, friendList: {friendId, createdAt}[], createdAt }
Post { id*, owner→User.uid, caption, hashTagTopic, status('Public'|'Friend'|'Private'), photoPost: fileName[],
       emoji, location, groupId?→Group.gId, groupName?, likes: {likeBy, createdAt}[],
       comments: {text, author→uid, createdAt}[], shareUsers: {shareBy, shareTo, status, createdAt}[],
       reportPost: {uid, postId, reason, createAt}[], participants: uid[], createAt(str), dateCreated(ts), date('M/D/YYYY') }
EventPost { eventId*, owner→uid, title, startDate/Time, endDate/Time, location, topic, ageRage, details, status,
       coverPhoto, interest: {interestBy,...}[], shareUsers[], reportEvent: {reportBy, eventId, reason, createAt}[], createAt(ts) }
IGroup { gId*, groupName, hostId→uid, members: uid[], status, details, coverPhoto, createAt }
Message (1:1 conversation) { conversationId*, participants: uid[2], content: {message, photoMessage[], emoji, senderId, receiverId}[], createAt, timestamp }
GroupMessage { conversationId*, receiverId→gId, participants: uid[], content[] (same shape), createAt }
INoti { notiId*, contentId→post/event id, actionMessage, actionBy→uid, actionTo?, receiverId: uid[], isRead, status, createAt(ts), dateCreated }
IMessageNoti { notiId*, conversationId, message, senderId, receiverId, isRead, createAt }
IGroupMessageNoti { notiId*, conversationId, groupId, senderId, receiverId: uid[], message, isRead, createAt }
```
Relationships are by `uid`/id string only. There are no FK constraints and nothing cascades. When a post is deleted, only the *first* matching noti is deleted.

## 6. Risks and unclear areas

- **Build is red on a clean checkout:** `@mui/lab@latest` breaks `npm install`, and `@types/firebase` breaks `tsc`.
- **Firebase web config is committed** in `src/config/firebase.tsx`, and it stays in git history.
- **No real security.** The session is an unsigned `localStorage` blob, so anyone can set `{uid: "<someone>"}` and act as them.
  The admin check is client-side only. The real protection was Firestore rules, which aren't in the repo (`rules.json` is for RTDB and unused).
- **Two user ID schemes:** CMU users have `uid = sha256(studentId)`. Email users have the Firebase Auth uid.
- **Inefficient patterns** are baked into the UI: every component lists the whole `Images/` bucket, and chat or noti send scans whole collections.
  A replacement data layer should provide `getImageUrl(fileName)` rather than reproduce `listAll`.
- `unFriend` and `decreaseLike` remove by index computed from possibly stale props, so they can remove the wrong entry.
- Mixed date formats (locale strings, `M/D/YYYY`, Firestore Timestamps). Sorting relies on `dateCreated`/`createAt` timestamps.
- Unknown: the CMU token backend (`VITE_BASE_URL`), Firestore indexes and security rules. None of these are in the repo.
