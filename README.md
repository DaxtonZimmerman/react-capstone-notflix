# NOTFLIX — React Capstone

A fictional movie catalog rebuilt from the original NOTFLIX project. The React version keeps the parody titles, artwork, and red/black design while adding the course's routing, state, form, and testing requirements in small steps.

Repository: [DaxtonZimmerman/react-capstone-notflix](https://github.com/DaxtonZimmerman/react-capstone-notflix). This is the source repository; a live deployment has not been created.

## Current progress

**Checkpoint 2: original catalog and poster cards.** Browse now loads all 28 fictional titles from local JSON, showing their original posters, titles, genres, types, and years. Loading, error/Retry, empty-catalog, and missing-poster states are handled. Card links open the matching dynamic address.

Home has the original No Weigh Home banner. MovieDetails and MyList remain placeholder pages. The details placeholder reads the slug from its address; it does not look up or validate movie data yet. Search/filter behavior, home poster rows, Context/reducer, saved list, review form, and final submission materials are still to be built. Passing the current tests does not mean the final capstone is complete.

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
- Twenty automated tests covering the scaffold and catalog.

Remaining core features: title search and working title details.

Planned stretches: a persisted My List and a validated personal ratings/reviews form. Genre/type filtering will retain the original catalog's browsing behavior.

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

The final suite still needs search, actual details lookup, reducer, form, save/remove, and persistence coverage as those features are added.

## Manual test checklist

Checkpoint checks actually run on December 6, 2026 in the in-app browser:

| Feature                  | Steps                                                 | Expected result                                                | Result                                       |
| ------------------------ | ----------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------- |
| Mobile navigation        | Open menu, select My List                             | My List heading appears and menu closes                        | Pass                                         |
| Direct route and refresh | Open `/movies/no-weigh-home`, then refresh            | Details placeholder reads the same slug                        | Pass                                         |
| Unknown page             | Visit `/does-not-exist`, then use Back to home        | Not Found appears; home link returns to the banner             | Pass                                         |
| Keyboard controls        | Tab from a fresh page; activate menu with Enter twice | Skip link receives focus; menu opens and closes                | Pass                                         |
| Home layout and image    | Check narrow/wide views and image loading             | Banner loads; page width matches viewport width                | Pass at measured CSS widths 341px and 1309px |
| Console                  | Exercise the scaffold routes and read error logs      | No app errors                                                  | Pass; no errors captured                     |
| Production build         | Run `npm run build`                                   | Build succeeds                                                 | Pass                                         |
| Browse catalog           | Open Browse at narrow and wide widths                 | 28 cards render, original posters load, no horizontal overflow | Pass at measured CSS widths 341px and 1309px |
| Card navigation          | Open The Breadfather card                             | Details placeholder reads breadfather                          | Pass                                         |
| Search                   | Add checks when search is built                       | Matching titles and empty results are handled                  | Pending                                      |
| Review validation        | Add checks when the form is built                     | Visible errors and successful valid submission                 | Pending                                      |
| List/review persistence  | Save and refresh once implemented                     | Data restores correctly                                        | Pending                                      |
| Unknown title slug       | Test after catalog lookup is implemented              | Missing title shows Not Found                                  | Pending                                      |

Responsive checks requested 375px and 1440px browser widths; the browser reported the CSS viewport widths listed above. Browser checks confirm image loading and responsive behavior; the automated image assertion only checks its source path. Repeat the full final checklist after later features, and verify deep-link refresh on any deployed host.

## AI use statement and sources

Codex assisted with planning and wrote the routing scaffold, catalog hook/components, tests, base styling, and project documentation. The original NOTFLIX README also records AI assistance with artwork and implementation. Its existing catalog text, banners, and posters are reused here; no new movie artwork was generated for this checkpoint.

The [AI use log](AI_USE_LOG.json) records actual assistance and verification. The personal reflection and a genuine code correction example are still pending.

Official references: [React Router routing](https://reactrouter.com/7.18.7/start/declarative/routing), [Vitest](https://vitest.dev/guide/), and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/). The instructor's allowed scaffold provided the structure for this first checkpoint.

All movies are fictional. This school project is not affiliated with Netflix and does not stream films or collect account/payment information.

## Reflection and presentation

Pending. Write the final 1–2 paragraph reflection from actual development experience, after the app is built and checked. The project plan includes a six-minute demo outline; the live demo must explain state, routing, tests, a real bug fix, and AI assistance accurately.
