# NOTFLIX — React Capstone

A fictional movie catalog rebuilt from the original NOTFLIX project. The React version keeps the parody titles, artwork, and red/black design while adding the course's routing, state, form, and testing requirements in small steps.

Repository: [DaxtonZimmerman/react-capstone-notflix](https://github.com/DaxtonZimmerman/react-capstone-notflix). This is the source repository; a live deployment has not been created.

## Current progress

**Checkpoint 6: Personal ratings and reviews.** Movie details now includes a controlled 1–5 rating and a review of up to 300 characters. Missing ratings and blank reviews show visible field errors. Save review stores one editable review per movie, confirms saving, and displays the saved review on details plus a personal rating on its card. Labels explain that reviews belong to this browser and are not public.

Browse retains title-only search, combined genre/type filters, reset, and no-results recovery. Type links such as `/browse?type=show` work after refresh; search text and genre remain local to the current visit to Browse.

The core movie flow, persisted My List, and validated reviews are implemented and tested. Final submission preparation remains: finish the personal reflection/learning log, screenshots or a live link, and demo rehearsal. Home poster rows and previews are optional additions. This checkpoint does not claim the student has completed the final ownership review.

## Features

Built so far:

- Five page components with React Router, including `/movies/:slug` and Not Found.
- A shared layout with navigation, footer, and Outlet.
- Local state for the mobile menu.
- A reusable PageIntro component with props.
- Original home artwork and responsive base styling.
- The original 28-title JSON catalog and matching poster/banner assets.
- A reusable MovieGrid, MovieCard, StatusMessage, and useCatalog hook.
- Real loading/error/Retry states, catalog validation, request cleanup, and a poster fallback.
- Controlled live search, combined genre/type filters, derived counts, reset, and no-results recovery.
- Matching movie/show details, original banners, metadata, descriptions, unknown-title handling, and Back to Browse.
- Shared Context/useReducer state, cross-page add/remove controls, derived header count, and localStorage persistence.
- Empty-list, invalid-data, and visit-only storage failure messages.
- Controlled rating/review form with accessible validation, a character counter, editable saved reviews, and browser-only confirmation.
- Personal ratings on cards and review persistence independent of My List membership.
- Ninety-six automated tests covering routing, loading, search, details, shared state, reviews, and persistence.

Core features complete: searchable catalog/cards, loading/error states, and dynamic movie details.

Completed stretches: genre/type filtering, a persisted My List, and personal ratings/reviews. The review form also satisfies the controlled-form validation requirement.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the full R1–R14 map, architecture, feature order, and final testing plan.

## Tech stack

React, React Router, Vite, CSS, Vitest, jsdom, and React Testing Library. The movie source is `public/data/movies.json`, a local structured JSON catalog fetched by useCatalog. No API key is needed.

## Shared state and storage

LibraryProvider wraps the routes in App. It calls useCatalog once and shares the catalog status, saved IDs, reviewsById, and reducer dispatch through useLibrary. Navigation, Browse cards, details, and My List read the same provider. ADD_TO_LIST and REMOVE_FROM_LIST update membership; SAVE_REVIEW saves or replaces the entry under a movie’s slug. Removing a title preserves its review, and saving a review preserves My List and other movies’ reviews. Counts and displayed saved movies are calculated from current state.

The storage key is `notflix-capstone-library-v1`, separate from the original site’s saved list. The stored object contains savedIds and reviewsById. Older saved-list-only objects load with empty reviews. Unique usable IDs and valid reviews for current catalog titles are displayed and persisted. Invalid review entries are dropped individually so valid titles/reviews survive. Storage is not overwritten while the catalog is loading or if it fails. If reading or writing storage fails, changes continue in memory with a visible visit-only warning and an honest review confirmation. There are no accounts or server storage; clearing browser data removes these personal entries.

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

The original eight tests cover the routing scaffold. Twelve catalog tests cover request loading, all 28 titles and metadata, poster paths, card links, network failure/Retry, HTTP failure, invalid JSON/data, duplicate IDs, an empty collection, a missing poster, and aborting a request on unmount. App is wrapped in MemoryRouter during tests; BrowserRouter lives in main.jsx.

Twelve search/filter cases cover a controlled query with case/whitespace normalization, title-only matching, rejection of description/genre-only matches, partial title matches, genre filtering, switching movie/show type, combined filters, empty-result recovery, clearing all inputs, direct type query links, and unsupported query fallback. The tests also verify that filtering does not refetch the catalog.

Nine details tests cover two different valid titles (a movie and a show), metadata/banner accuracy, loading before lookup, an unknown slug, network error/Retry, HTTP failure, return navigation, empty data, and missing banner data. Existing routing/card-link tests now verify actual selected content instead of placeholders.

Twenty-two reducer cases verify immutable add/remove/review actions, editing without duplicates, preservation of other state, invalid IDs/ratings/text, and unknown actions. Fourteen My List tests cover empty state, cross-page interactions, counts, remount persistence, invalid/stale IDs, blocked reads, failed writes, protecting data during catalog loading/failure, Retry, and Strict Mode.

Nineteen review cases cover blank/missing/whitespace input, successful trimmed saves, the 300-character boundary and oversized input, editing, separate movie reviews, card ratings, direct slug changes resetting drafts, remount persistence, preservation of My List/reviews on removal, old saved-list compatibility, damaged review containers/entries, salvaging reviews from a damaged list, blocked/full storage, and protecting reviews during catalog loading/failure with Retry.

## Manual test checklist

Checkpoint checks actually run on December 6, 2026 in the in-app browser:

| Feature                        | Steps                                                                            | Expected result                                                | Result                                            |
| ------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------- |
| Mobile navigation              | Open menu, select My List                                                        | My List heading appears and menu closes                        | Pass                                              |
| Direct route and refresh       | Open `/movies/hallway-nine`, then refresh                                        | Matching show content and banner remain visible                | Pass at 375px                                     |
| Unknown page                   | Visit `/does-not-exist`, then use Back to home                                   | Not Found appears; home link returns to the banner             | Pass                                              |
| Keyboard controls              | Tab from a fresh page; activate menu with Enter twice                            | Skip link receives focus; menu opens and closes                | Pass                                              |
| Home layout and image          | Check narrow/wide views and image loading                                        | Banner loads; page width matches viewport width                | Pass at measured CSS widths 341px and 1309px      |
| Console                        | Exercise the scaffold routes and read error logs                                 | No app errors                                                  | Pass; no errors captured                          |
| Production build               | Run `npm run build`                                                              | Build succeeds                                                 | Pass                                              |
| Browse catalog                 | Open Browse at narrow and wide widths                                            | 28 cards render, original posters load, no horizontal overflow | Pass at measured CSS widths 341px and 1309px      |
| Back to Browse                 | Activate the details-page back link with Enter                                   | Working catalog returns with all 28 titles                     | Pass                                              |
| Search and combined filters    | Search bread, select Comedy and Shows                                            | Only Breaking Bread remains; count is 1 of 28                  | Pass at 1440px                                    |
| Empty results and reset        | Change genre to Action, then Clear filters                                       | Empty message appears; reset restores all inputs and 28 cards  | Pass                                              |
| Title-only search              | Search bat, then fatm                                                            | bat has no title matches; fatm finds Fatman Begins             | Pass; browser checked                             |
| Direct type link               | Open and refresh `/browse?type=show`                                             | Shows remains selected and four shows appear                   | Pass                                              |
| Review validation              | Submit blank fields, then a rating with whitespace-only text; submit valid text  | Field errors appear; valid review saves with confirmation      | Pass                                              |
| My List across pages           | Save No Weigh Home on Browse; open details and My List                           | Saved state and header count agree                             | Pass                                              |
| My List persistence            | Refresh saved page, remove using Enter, refresh again                            | Addition survives; removal stays removed                       | Pass at 375px                                     |
| Details saving/removal         | Add The Breadfather on details; open mobile My List; remove it                   | Correct title is saved/removed and count updates               | Pass                                              |
| Empty-list recovery            | Remove last title, use Browse titles                                             | Helpful empty state and working catalog link                   | Pass                                              |
| My List layout and console     | Check phone and desktop views and captured errors                                | No horizontal overflow or app console errors                   | Pass at measured widths 375px/1440px              |
| Storage failure                | Automated blocked-read/write and malformed-data cases                            | App stays usable and displays a warning                        | Automated pass; manual failure simulation pending |
| Review persistence and editing | Save a review, edit rating/text, reload details                                  | Latest rating/text restore and form is prefilled               | Pass                                              |
| Review / My List separation    | Save a reviewed title, inspect its My List card, remove title, return to details | Card shows personal rating; removal preserves review           | Pass                                              |
| Different movie review         | Open The Breadfather after reviewing No Weigh Home                               | New form is empty; no draft or rating leaks                    | Pass                                              |
| Review layout / console        | Inspect form at 375px and 1440px; read error logs                                | No horizontal overflow or captured app errors                  | Pass                                              |
| Unknown title slug             | Open `/movies/not-a-real-movie`                                                  | Movie not found appears with a usable Browse link              | Pass                                              |

The My List browser checks were completed after browser access was restored and the local preview restarted. They cover normal saving/removal/persistence, mobile navigation, keyboard removal, empty-state recovery, and layout. Storage failure scenarios were verified by automated tests rather than simulated in the live browser.

Details checks at 375px and 1440px verified loaded matching banners, readable content, and no horizontal page overflow. Network/error recovery and missing banner data are also covered by automated tests.

Initial checkpoint responsive checks requested 375px and 1440px browser widths and reported CSS widths 341px/1309px. The search checkpoint used actual measured CSS widths 375px/1440px with no horizontal page overflow. Browser checks confirm image loading and responsive behavior; the automated image assertion only checks its source path. Repeat the full final checklist after later features, and verify deep-link refresh on any deployed host.

## AI use statement and sources

Codex assisted with planning and wrote the routing scaffold, catalog/search/filter and details components, Context/reducer library, storage handling, My List controls, tests, base styling, and project documentation. The original NOTFLIX README also records AI assistance with artwork and implementation. Its existing catalog text, banners, and posters are reused here; no new movie artwork was generated for this checkpoint.

The [AI use log](AI_USE_LOG.json) records actual assistance and verification. The personal reflection is still pending. A genuine correction example is now recorded: Daxton reported that searching bat returned Dude, Where's My Charger? because its description contains battery. Codex changed the text search to titles only and added regression coverage. The bug was identified by Daxton; the code fix and tests were implemented with Codex assistance.

Official references: [React Router routing](https://reactrouter.com/7.18.7/start/declarative/routing), [Vitest](https://vitest.dev/guide/), and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/). The instructor's allowed scaffold provided the structure for this first checkpoint.

All movies are fictional. This school project is not affiliated with Netflix and does not stream films or collect account/payment information.

## Reflection and presentation

Pending. Write the final 1–2 paragraph reflection from actual development experience, after the app is built and checked. The project plan includes a six-minute demo outline; the live demo must explain state, routing, tests, a real bug fix, and AI assistance accurately.
