# QA report: UI redesign, Phase 7

Date: 2026-12-18 · Branch: `updateCode` · Build: local demo store, signed in as the seeded user Alice (not an admin).

## What was tested

**Routes (23):** `/`, `/hashtag/%23football`, `/topics`, `/groups`, `/saved`, `/memories`, `/notifications`, `/messages`,
`/search?q=s`, `/settings`, `/members`, `/events`, `/report`, `/profileBlog/seed-alice`, `/aboutMe/seed-alice`,
`/friends/seed-alice`, `/collections/seed-alice`, `/profileBlog/seed-bob`, `/eventsDetail/seed-event-1`,
`/groupDetail/seed-group-1`, plus three links to items that don't exist (group, event, profile).

**Widths:** 390px (phone), 768px (tablet), 1280px (desktop). **Modes:** light and dark. That makes 138 page loads.

**Automated checks on every load:**
- sideways scrolling
- buttons, links and inputs with no accessible name
- tap targets under 24px at phone width (WCAG 2.5.8)
- broken images
- duplicate IDs
- one `<h1>` per page
- the browser tab title
- console errors and uncaught exceptions

**Visual review:** screenshots of every route at all three widths in both modes. Popups were also opened at phone and tablet width: the post viewer, the create-post form and a chat window.

## Results

The final run found no sideways scrolling, unnamed controls, broken images, duplicate IDs, small tap targets or console errors on any route, at any width, in either mode.

### Fixed during this phase

| Problem | Where | Fix |
|---|---|---|
| Hashtag links, the location link and "N comments" were 17–20px tall on phones | Post cards (feed, search, profiles, hashtag and group pages) | Now at least 24px tall |
| Friend names and the event location link were 20px tall | Friends tab, event header | Now at least 24px tall |
| Event detail tab title read "Events" | `helper/pageTitle.ts` | `/eventsDetail` is now matched before `/events`; it reads "Event" |
| No page heading | Home, "not available" pages (including Reports for non-admins) | Home has a heading that only screen readers announce ("Home feed"); the "not available" card title is now an `<h1>` |
| Filter chips ran off the screen and "Events" and "Hashtags" were cut off | Search, at phone width | The chips wrap onto a second line |
| One member card filled the whole phone width, with a huge avatar | People you may know | Two cards per row on phones |
| Member picker fixed at 500px, wider than a phone | Group "Add members" popup | Fills the popup width |
| Chat list search box sized in "vh" units | "New message" chat list | Fluid on phones, 240px on desktop |

### Checked and fine

- **Layout:** one column on phones, a full-width feed on tablets, three columns on desktop. The bottom bar appears below 900px and the top tabs from 900px up.
- **Detail pages:** event and group pages show the side cards under the main content on phones and tablets, and beside it on desktop.
- **Dark mode:** all pages are readable and buttons use dark text on purple (see Phase 6).
- **Popups:** the post viewer, the create-post form and the chat window fit at 390px.
- **Missing items:** links to a deleted group, event or profile show the "isn't available" card with a way back.
- **Reports:** a non-admin gets the "not available" card instead of the admin page.

## Not covered (needs a manual pass)

- **Reports as an admin.** Testing it means signing out of the shared demo session and signing in as the seeded admin.
- **The login and password reset pages**, including the new inline errors, for the same reason.
- **Actions that change data:** creating, editing and deleting posts, events and groups, and uploading photos. Forms were opened, never submitted.
- **Supabase mode.** Only the local demo store was used.
- **Real devices and screen readers.** Widths were simulated with iframes. Touch-only rules such as the 40px icon buttons and always-visible comment options need a real phone or tablet. Screen reader output was checked through the page structure, not with NVDA or VoiceOver.
- **Very long content:** long names, captions and many photos. The seed data is short.

## Known behavior, not changed

- **Tablet detail pages:** at 768px the event and group side cards come after the posts, so on a busy group you scroll past the feed to reach About and Members.
- **Page layouts differ by design:** People you may know and Events use the centered page layout without sidebars, while Groups, Communities and the new pages use the three-column feed layout.
