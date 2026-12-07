# NOTFLIX — React Capstone

A fictional movie catalog rebuilt from the original NOTFLIX project. The React version keeps the parody titles, artwork, and red/black design while adding the course's routing, state, form, and testing requirements in small steps.

Repository: [DaxtonZimmerman/react-capstone-notflix](https://github.com/DaxtonZimmerman/react-capstone-notflix). This is the source repository; a live deployment has not been created.

## Current progress

**December 7, 2026 update.** A 6.2-second 3D N opening flows into the full-screen profile picker at `/sign-in`. Choose a profile and use a four-digit demo PIN, or browse as a guest. All **116 tests in 8 files** and the production build pass.

The Home page component handles both `/` and `/sign-in` through an optional React Router route segment. The app still has five page components, including the dynamic movie details route and Not Found. See [SUBMISSION_AUDIT.md](SUBMISSION_AUDIT.md) for the course requirements and remaining demo preparation.

## Features

Built so far:

- Five page components with React Router, including `/movies/:slug` and Not Found.
- A shared layout with navigation, footer, and Outlet.
- Local state for the mobile menu.
- A reusable PageIntro component with props.
- Original artwork reused in the featured home hero and catalog.
- The original 28-title JSON catalog and matching poster/banner assets.
- A reusable MovieGrid, MovieCard, StatusMessage, and useCatalog hook.
- Real loading/error/Retry states, catalog validation, request cleanup, and a poster fallback.
- Controlled live search, combined genre/type filters, derived counts, reset, and no-results recovery.
- Matching movie/show details, original banners, metadata, descriptions, unknown-title handling, and Back to Browse.
- Shared Context/useReducer state, cross-page add/remove controls, derived header count, and localStorage persistence.
- Empty-list, invalid-data, and visit-only storage failure messages.
- Controlled rating/review form with accessible validation, a character counter, editable saved reviews, and browser-only confirmation.
- Personal ratings on cards and review persistence independent of My List membership.
- Streaming-style navigation, horizontal poster shelves, keyboard controls, and compact My List buttons on Home.
- An original 3D NOTFLIX opening that plays through automatically, with a static view for reduced motion.
- A four-digit demo PIN, illustrated profile avatars, same-tab profile persistence, switching and sign-out.
- 116 automated tests covering routing, loading, search, details, shared state, reviews, persistence and the demo flow.

Core features complete: searchable catalog/cards, loading/error states, and dynamic movie details.

Completed stretches: genre/type filtering, a persisted My List, and personal ratings/reviews. The review form also satisfies the controlled-form validation requirement.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the full R1–R14 map, architecture, feature order, and final testing plan.

## Tech stack

React, React Router, Vite, CSS, Vitest, jsdom, and React Testing Library. The movie source is `public/data/movies.json`, a local structured JSON catalog fetched by useCatalog. No API key is needed.

## Shared state and storage

LibraryProvider wraps the routes in App. It calls useCatalog once and shares the catalog status, saved IDs, reviewsById, and reducer dispatch through useLibrary. Navigation, Browse cards, details, and My List read the same provider. ADD_TO_LIST and REMOVE_FROM_LIST update membership; SAVE_REVIEW saves or replaces the entry under a movie’s slug. Removing a title preserves its review, and saving a review preserves My List and other movies’ reviews. Counts and displayed saved movies are calculated from current state.

The storage key is `notflix-capstone-library-v1`, separate from the original site’s saved list. The stored object contains savedIds and reviewsById. Older saved-list-only objects load with empty reviews. Unique usable IDs and valid reviews for current catalog titles are displayed and persisted. Invalid review entries are dropped individually so valid titles/reviews survive. Storage is not overwritten while the catalog is loading or if it fails. If reading or writing storage fails, changes continue in memory with a visible visit-only warning and an honest review confirmation. There are no accounts or server storage; clearing browser data removes these personal entries.

## Trying the demo sign-in

The first signed-out visit to Home opens `/sign-in` and runs the 6.2-second 3D N sequence. The timer reveals the profile picker after the animation, even if you press Escape. Reduced motion holds a still frame for the same duration. The same tab remembers one completed opening.

Choose a profile, then enter any four digits such as `0000` or `8046`. Press Enter or select **Continue**. Use the top-right avatar to switch profiles or sign out. Choose **Browse as guest** to explore without a demo profile. Direct catalog and movie links also work as a guest.

The PIN stays in the form. The tab saves only the predefined profile ID and the opening completion flag in sessionStorage. My List and reviews use localStorage and remain shared across demo profiles in the same browser.

## Setup

Use Node.js 24 and npm. From this project folder:

```bash
npm install
npm run dev
```

Open the local address printed in the terminal. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Running tests

```bash
npm test
```

`npm test` runs the complete suite once and exits. Use `npm run test:watch` to rerun tests while editing, and `npm run format:check` to check formatting.

Eight app tests cover the featured home, original catalog and shared routing. Twelve catalog tests cover request loading, all 28 titles and metadata, poster paths, card links, network failure/Retry, HTTP failure, invalid JSON/data, duplicate IDs, an empty collection, a missing poster, and aborting a request on unmount. App is wrapped in MemoryRouter during tests; BrowserRouter lives in main.jsx.

Twelve search/filter cases cover a controlled query with case/whitespace normalization, title-only matching, rejection of description/genre-only matches, partial title matches, genre filtering, switching movie/show type, combined filters, empty-result recovery, clearing all inputs, direct type query links, and unsupported query fallback. The tests also verify that filtering does not refetch the catalog.

Nine details tests cover two different valid titles (a movie and a show), metadata/banner accuracy, loading before lookup, an unknown slug, network error/Retry, HTTP failure, return navigation, empty data, and missing banner data. Existing routing/card-link tests now verify actual selected content instead of placeholders.

Twenty-two reducer cases verify immutable add/remove/review actions, editing without duplicates, preservation of other state, invalid IDs/ratings/text, and unknown actions. Fourteen My List tests cover empty state, cross-page interactions, counts, remount persistence, invalid/stale IDs, blocked reads, failed writes, protecting data during catalog loading/failure, Retry, and Strict Mode.

Nineteen review cases cover blank/missing/whitespace input, successful trimmed saves, the 300-character boundary and oversized input, editing, separate movie reviews, card ratings, direct slug changes resetting drafts, remount persistence, preservation of My List/reviews on removal, old saved-list compatibility, damaged review containers/entries, salvaging reviews from a damaged list, blocked/full storage, and protecting reviews during catalog loading/failure with Retry.

Twenty demo and session cases cover exact-length PIN validation, leading zeroes, discarding the PIN, keyboard focus, profile switching and persistence, blocked storage, shared-library preservation, home rows, and opening timing, timer cleanup, and the full-page handoff.

## Screenshots

Actual December 7 production-build captures at desktop 1280px or 1440px and mobile 375px. The displayed reviews are labeled demo data entered through the UI. Existing fictional artwork is reused; the screenshots are not generated mockups.

### Opening and sign-in

![The 3D NOTFLIX N during its close-up reveal](docs/screenshots/opening-desktop.jpg)

<img src="docs/screenshots/signin-desktop.jpg" alt="Four-digit demo PIN for the selected profile" width="700" />
<img src="docs/screenshots/profiles-desktop.jpg" alt="Three sample profiles on the full-screen sign-in page" width="700" />

### Featured home and catalog

![Compact profile avatar and dropdown on the featured home screen](docs/screenshots/profile-menu-desktop.jpg)

![Home poster shelves and compact My List controls](docs/screenshots/home-shelves-desktop.jpg)

![Search, filters and original catalog cards](docs/screenshots/browse-desktop.jpg)

### Movie details and personal review

![Selected movie and editable browser-local review](docs/screenshots/details-review-desktop.jpg)

### Mobile views

<img src="docs/screenshots/pin-mobile.jpg" alt="Four-digit demo PIN on a phone-width screen" width="280" />

<img src="docs/screenshots/profiles-mobile.jpg" alt="Profile picker at phone width" width="280" />
<img src="docs/screenshots/home-shelves-mobile.jpg" alt="Home poster shelves at phone width" width="280" />
<img src="docs/screenshots/my-list-mobile.jpg" alt="Saved titles with their personal ratings at phone width" width="280" />
<img src="docs/screenshots/review-mobile.jpg" alt="Editable personal review at phone width" width="280" />

## Manual test checklist

The original core audit below was run December 6, 2026 against the built app using `npm run preview -- --port 4179 --strictPort` in the in-app browser. These are checks performed by Codex, not a claim that the student personally completed the checklist.

| Feature                  | Steps                                                        | Expected result                                  | Result                        |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------ | ----------------------------- |
| Home and navigation      | Open home; activate Browse titles                            | Original hero loads; Browse appears              | Pass                          |
| Catalog and artwork      | Open Browse on desktop                                       | 28 cards; visible posters load                   | Pass                          |
| Combined filters         | Search bread; choose Comedy and Shows                        | Breaking Bread only; 1 of 28                     | Pass                          |
| Empty results and reset  | Change genre to Action; clear filters                        | Helpful empty state; full catalog restored       | Pass                          |
| Title-only regression    | Search bat, then fatm                                        | No bat match; Fatman Begins matches fatm         | Pass                          |
| Dynamic details          | Open No Weigh Home and The Breadfather                       | Matching title, banner, metadata and description | Pass                          |
| My List across pages     | Save on Browse; open details and My List                     | Saved state and header count agree               | Pass                          |
| Saved-list refresh       | Reload My List after saving                                  | Saved card and personal rating restore           | Pass                          |
| Review validation        | Submit blank; then rating plus whitespace text               | Visible errors; invalid input is not saved       | Pass                          |
| Review save/edit         | Save demo text; edit rating/text; activate Save with Enter   | Confirmation and updated saved review            | Pass                          |
| Review refresh           | Reload details after editing                                 | Edited text and rating prefill form              | Pass                          |
| Review independence      | Open another movie                                           | Previous movie’s review does not leak            | Pass                          |
| Remove saved title       | Remove with Enter; refresh; reopen its details               | Empty list stays empty; review remains saved     | Pass                          |
| Empty-list recovery      | Use Browse titles from empty My List                         | Working catalog returns                          | Pass                          |
| Mobile navigation        | Open menu; choose Browse                                     | Browse appears; menu closes                      | Pass at 375px                 |
| Direct route and refresh | Open and reload /movies/hallway-nine                         | Matching show and banner remain visible          | Pass at 375px                 |
| Direct type link         | Open and reload /browse?type=show                            | Shows remains selected; four cards               | Pass at 375px                 |
| Unknown movie            | Open /movies/not-a-real-movie; use Back to Browse with Enter | Movie not found; recovery link works             | Pass                          |
| Unknown page             | Open /does-not-exist; use Back to home                       | Page not found; home returns                     | Pass                          |
| Keyboard focus           | Reload home; press Tab                                       | Visible skip link receives focus                 | Pass                          |
| Responsive layout        | Inspect home/catalog/details/form/list at tested widths      | Readable controls; no horizontal page overflow   | Pass at measured 375px/1440px |
| Console                  | Read error logs after the above flows                        | No app errors captured                           | Pass                          |
| Tests and build          | Run npm test and npm run build                               | All tests and build succeed                      | Pass then: 96 tests / 7 files |

Failure paths were also verified by automated tests: pending catalog loading, request/HTTP/JSON errors with Retry, empty data, poster failure, request cleanup, malformed stored data, blocked storage reads, and failed writes. These were not manually injected in the live browser during this audit. A deployed-host deep-link check is not applicable because no live deployment exists; screenshots satisfy R13’s screenshots-or-live-link option. A future static host must support BrowserRouter fallback and the correct Vite base path.

### December 7 initial redesign verification

Historical checks against the production preview before the cinematic sign-in update.

| Check                                                                             | Actual result                                                                                            |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Welcome, featured home, Browse, details, My List and review form at tested widths | Consistent new styling; no measured page overflow at 375px/1440px                                        |
| Demo form invalid submit, made-up valid submit, and skip-form option              | Visible errors; profile picker opens; email/password fields are discarded                                |
| Profile refresh, switch and sign-out                                              | Same-tab selection restores; switching/sign-out keeps the browser library                                |
| Scrolling row arrows and links                                                    | Row scroll offset changes; selecting a title opens its correct details from the top                      |
| Save on home row, open details/list, refresh, remove with Enter                   | Buttons/count/cards agree; persistence and empty-state recovery work                                     |
| Review invalid submit, save/edit and refresh; removal from My List                | Validation/confirmation work; edited review persists independently of membership                         |
| Search/filter combination and bat regression                                      | bread + Comedy + Shows gives one title; bat has no title match                                           |
| Mobile menu and modal keyboard controls                                           | Navigation closes menu; Escape closes dialog and restores opener focus; Tab/Shift+Tab wrap inside dialog |
| Invalid page/movie routes and recovery links                                      | Correct missing-state messages and working recovery                                                      |
| Console, tests, build                                                             | No captured browser errors; 109 tests / 8 files and production build pass                                |

The new demo storage-failure cases are automated. Physical-device testing and live-host deployment have not been performed.

### Cinematic opening and sign-in verification

| Check                           | Actual result                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Open Home in a fresh tab        | The 3D opening starts at `/sign-in` and the full-screen picker follows after about 6.2 seconds.                          |
| Press Escape during the opening | The animation keeps playing and entry controls appear after it finishes.                                                 |
| Sign in at desktop width        | A three-digit PIN shows validation. Enter accepts `0000` and opens featured Home.                                        |
| Refresh after sign-in           | The profile and featured Home return.                                                                                    |
| Open sign-in at 375px           | The picker fits the page. PIN entry is readable, Back to profiles restores focus, and Browse as guest opens the catalog. |
| Check logs and run final checks | No browser errors captured in tested flows. 116 automated tests and the production build pass.                           |

## AI use statement and sources

I developed NOTFLIX by extending my original project and directing its features and visual design. I chose to keep the fictional catalog and artwork, worked through feature decisions, identified problems like the unrelated search result, and reviewed proposed changes throughout development.

I used Codex for assistance with planning, implementation, debugging, tests, and documentation. The AI Use Log records that assistance and how the project changed through each checkpoint.

The original NOTFLIX README also records AI assistance with artwork and implementation. Existing catalog text, banners and posters are reused here; no new raster artwork was generated for this redesign. The new layout, demo components and tests are recorded as Codex-assisted implementation in the log.

The [AI use log](AI_USE_LOG.json) records assistance and verification. Earlier user-edited prompt wording is preserved and explicitly distinguished from originalRecordedPrompt values taken from the prior development record. The omitted catalog checkpoint was restored. Daxton’s own slug explanation and three explicitly approved AI-drafted bug/My List/test explanations are recorded with their sources. The reflection below uses those approved answers; remaining personal learning fields and the live demonstration still need review. A genuine correction example is now recorded: Daxton reported that searching bat returned Dude, Where's My Charger? because its description contains battery. Codex changed the text search to titles only and added regression coverage. The bug was identified by Daxton; the code fix and tests were implemented with Codex assistance.

Official references: [React Router routing](https://reactrouter.com/7.18.7/start/declarative/routing), [Vitest](https://vitest.dev/guide/), and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/). The instructor's allowed scaffold provided the structure for this first checkpoint.

All movies are fictional. This school project is not affiliated with Netflix and does not stream films or collect account/payment information.

## Reflection

Assembled with Codex from the answers Daxton approved in chat, his own slug explanation, and the December 6 audit results (96 passing tests at that checkpoint; the December 7 redesign has 109). The written reflection is AI-assisted; the live ownership/demo requirement still needs a rehearsal.

I chose to extend my original NOTFLIX project because I liked its style and fictional movies. One bug I caught was that searching “bat” showed an unrelated movie. The search was checking descriptions too, and one contained “battery.” I pointed out the problem, and Codex helped change the search to check titles only and added tests to keep that bug from coming back. Codex ran the full test suite and production build and checked the main flows in the browser. All 96 tests passed, including checks for search, routing, validation, My List, reviews, and persistence.

I understand slugs better now because they make URLs readable and identify which movie a route should show. For example, /movies/no-weigh-home gives the app a slug it can match to the catalog. With My List, clicking the button sends the movie’s slug to the reducer, which updates the shared list without duplicates. The header and saved page use that same state, and an effect saves it to localStorage so it survives refresh. A test I would demonstrate searches for “bat” and checks that no movies appear, since no catalog title contains it. I used Codex for implementation, explanations, and testing help while making decisions about the project and pointing out behavior that needed to change.

## Presentation preparation

Prepare a 5–7 minute demo covering the app, actual component tree/routes/state/reducer/data flow, running tests live, one explained test, the real search correction, and accurate AI assistance. Detailed practice questions and code walkthroughs remain in local study notes outside this repository. No Canvas submission was made.
