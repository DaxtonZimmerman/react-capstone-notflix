# NOTFLIX — React Capstone

A fictional movie catalog rebuilt from the original NOTFLIX project. The React version keeps the parody titles, artwork, and red/black design while adding the course's routing, state, form, and testing requirements in small steps.

Repository: [DaxtonZimmerman/react-capstone-notflix](https://github.com/DaxtonZimmerman/react-capstone-notflix). This is the source repository; a live deployment has not been created.

## Current progress

**Checkpoint 4: movie details.** Search results now open a complete details page with the matching original banner, title, year, genre, type, and description. The page reuses useCatalog, handles loading and errors with Retry, and shows Movie not found for unknown slugs. Back to Browse works from every state.

Browse retains title-only search, combined genre/type filters, reset, and no-results recovery. Type links such as `/browse?type=show` work after refresh; search text and genre remain local to the current visit to Browse.

The core movie flow is implemented and tested. MyList remains a placeholder. Context/reducer, persisted My List, the validated review form, home poster rows, and final submission materials are still to be completed. The app is not ready for final submission yet.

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
- Forty-one automated tests covering routing, catalog loading, search/filter behavior, and details.

Core features complete: searchable catalog/cards, loading/error states, and dynamic movie details.

Planned stretches: a persisted My List and a validated personal ratings/reviews form. Genre/type filtering is already implemented as an additional stretch.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the full R1–R14 map, architecture, feature order, and final testing plan.

## Tech stack

React, React Router, Vite, CSS, Vitest, jsdom, and React Testing Library. The movie source is `public/data/movies.json`, a local structured JSON catalog fetched by useCatalog. No API key is needed.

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

The final suite still needs reducer, form, save/remove, and persistence coverage as those features are added.

## Manual test checklist

Checkpoint checks actually run on December 6, 2026 in the in-app browser:

| Feature                     | Steps                                                 | Expected result                                                | Result                                       |
| --------------------------- | ----------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------- |
| Mobile navigation           | Open menu, select My List                             | My List heading appears and menu closes                        | Pass                                         |
| Direct route and refresh    | Open `/movies/hallway-nine`, then refresh             | Matching show content and banner remain visible                | Pass at 375px                                |
| Unknown page                | Visit `/does-not-exist`, then use Back to home        | Not Found appears; home link returns to the banner             | Pass                                         |
| Keyboard controls           | Tab from a fresh page; activate menu with Enter twice | Skip link receives focus; menu opens and closes                | Pass                                         |
| Home layout and image       | Check narrow/wide views and image loading             | Banner loads; page width matches viewport width                | Pass at measured CSS widths 341px and 1309px |
| Console                     | Exercise the scaffold routes and read error logs      | No app errors                                                  | Pass; no errors captured                     |
| Production build            | Run `npm run build`                                   | Build succeeds                                                 | Pass                                         |
| Browse catalog              | Open Browse at narrow and wide widths                 | 28 cards render, original posters load, no horizontal overflow | Pass at measured CSS widths 341px and 1309px |
| Back to Browse              | Activate the details-page back link with Enter        | Working catalog returns with all 28 titles                     | Pass                                         |
| Search and combined filters | Search bread, select Comedy and Shows                 | Only Breaking Bread remains; count is 1 of 28                  | Pass at 1440px                               |
| Empty results and reset     | Change genre to Action, then Clear filters            | Empty message appears; reset restores all inputs and 28 cards  | Pass                                         |
| Title-only search           | Search bat, then fatm                                 | bat has no title matches; fatm finds Fatman Begins             | Pass; browser checked                        |
| Direct type link            | Open and refresh `/browse?type=show`                  | Shows remains selected and four shows appear                   | Pass                                         |
| Review validation           | Add checks when the form is built                     | Visible errors and successful valid submission                 | Pending                                      |
| List/review persistence     | Save and refresh once implemented                     | Data restores correctly                                        | Pending                                      |
| Unknown title slug          | Open `/movies/not-a-real-movie`                       | Movie not found appears with a usable Browse link              | Pass                                         |

Details checks at 375px and 1440px verified loaded matching banners, readable content, and no horizontal page overflow. Network/error recovery and missing banner data are also covered by automated tests.

Initial checkpoint responsive checks requested 375px and 1440px browser widths and reported CSS widths 341px/1309px. The search checkpoint used actual measured CSS widths 375px/1440px with no horizontal page overflow. Browser checks confirm image loading and responsive behavior; the automated image assertion only checks its source path. Repeat the full final checklist after later features, and verify deep-link refresh on any deployed host.

## AI use statement and sources

Codex assisted with planning and wrote the routing scaffold, catalog/search/filter and details components, tests, base styling, and project documentation. The original NOTFLIX README also records AI assistance with artwork and implementation. Its existing catalog text, banners, and posters are reused here; no new movie artwork was generated for this checkpoint.

The [AI use log](AI_USE_LOG.json) records actual assistance and verification. The personal reflection is still pending. A genuine correction example is now recorded: Daxton reported that searching bat returned Dude, Where's My Charger? because its description contains battery. Codex changed the text search to titles only and added regression coverage. The bug was identified by Daxton; the code fix and tests were implemented with Codex assistance.

Official references: [React Router routing](https://reactrouter.com/7.18.7/start/declarative/routing), [Vitest](https://vitest.dev/guide/), and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/). The instructor's allowed scaffold provided the structure for this first checkpoint.

All movies are fictional. This school project is not affiliated with Netflix and does not stream films or collect account/payment information.

## Reflection and presentation

Pending. Write the final 1–2 paragraph reflection from actual development experience, after the app is built and checked. The project plan includes a six-minute demo outline; the live demo must explain state, routing, tests, a real bug fix, and AI assistance accurately.
