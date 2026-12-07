# NOTFLIX — React Capstone

A fictional movie catalog rebuilt from the original NOTFLIX project. The React version keeps the parody titles, artwork, and red/black design while adding the course's routing, state, form, and testing requirements in small steps.

Repository: [DaxtonZimmerman/react-capstone-notflix](https://github.com/DaxtonZimmerman/react-capstone-notflix). This is the source repository; a live deployment has not been created.

## Current progress

**Checkpoint 1: routing and shared layout.** Home has the original No Weigh Home banner. Browse, MovieDetails, and MyList are placeholder pages. Navigation, the mobile menu, and the unknown-page route work. The details placeholder reads the slug from its address; it does not look up or validate movie data yet.

The complete movie catalog, search/filter behavior, Context/reducer, saved list, review form, and final submission materials are still to be built. Passing scaffold tests does not mean the final capstone is complete.

## Features

Built in this checkpoint:

- Five page components with React Router, including `/movies/:slug` and Not Found.
- A shared layout with navigation, footer, and Outlet.
- Local state for the mobile menu.
- A reusable PageIntro component with props.
- Original home artwork and responsive base styling.
- Eight automated tests covering the scaffold.

Planned core features: catalog cards, title search, loading/error/Retry states, and working title details.

Planned stretches: a persisted My List and a validated personal ratings/reviews form. Genre/type filtering will retain the original catalog's browsing behavior.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the full R1–R14 map, architecture, feature order, and final testing plan.

## Tech stack

React, React Router, Vite, CSS, Vitest, jsdom, and React Testing Library. The eventual movie source is a local structured JSON catalog. No API key is needed.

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

The current eight tests check Home rendering, header navigation, the Browse button, the shared layout on My List, reading a dynamic slug, unknown-page recovery, menu toggling, and closing the menu after navigation. App is wrapped in MemoryRouter during tests; BrowserRouter lives in main.jsx.

The final suite still needs catalog/search/error, reducer, form, save/remove, and persistence coverage as those features are added.

## Manual test checklist

Checkpoint checks actually run on December 6, 2026 in the in-app browser:

| Feature                             | Steps                                                 | Expected result                                       | Result                                       |
| ----------------------------------- | ----------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------- |
| Mobile navigation                   | Open menu, select My List                             | My List heading appears and menu closes               | Pass                                         |
| Direct route and refresh            | Open `/movies/no-weigh-home`, then refresh            | Details placeholder reads the same slug               | Pass                                         |
| Unknown page                        | Visit `/does-not-exist`, then use Back to home        | Not Found appears; home link returns to the banner    | Pass                                         |
| Keyboard controls                   | Tab from a fresh page; activate menu with Enter twice | Skip link receives focus; menu opens and closes       | Pass                                         |
| Home layout and image               | Check narrow/wide views and image loading             | Banner loads; page width matches viewport width       | Pass at measured CSS widths 341px and 1309px |
| Console                             | Exercise the scaffold routes and read error logs      | No app errors                                         | Pass; no errors captured                     |
| Production build                    | Run `npm run build`                                   | Build succeeds                                        | Pass                                         |
| Search/catalog loading and recovery | Add tests when the catalog is built                   | Correct results, real status messages, Retry recovery | Pending                                      |
| Review validation                   | Add checks when the form is built                     | Visible errors and successful valid submission        | Pending                                      |
| List/review persistence             | Save and refresh once implemented                     | Data restores correctly                               | Pending                                      |
| Unknown title slug                  | Test after catalog lookup is implemented              | Missing title shows Not Found                         | Pending                                      |

Responsive checks requested 375px and 1440px browser widths; the browser reported the CSS viewport widths listed above. Browser checks confirm image loading and responsive behavior; the automated image assertion only checks its source path. Repeat the full final checklist after later features, and verify deep-link refresh on any deployed host.

## Learning notes

[LEARNING_NOTES.md](LEARNING_NOTES.md) explains the important lines in each completed checkpoint. Checkpoint 1 covers BrowserRouter, Route, Outlet, useParams, useState, and one navigation test.

## AI use statement and sources

Codex assisted with planning and wrote the initial routing scaffold, tests, base styling, and checkpoint documentation. The original NOTFLIX README also records AI assistance with artwork and implementation. Its existing banner and text are reused here; no new movie artwork was generated for this checkpoint.

The [AI use log](AI_USE_LOG.json) records actual assistance and verification. Daxton's personal learning answers and a genuine code correction example are not yet filled in. Do not describe this as a project made without AI.

Official references: [React Router routing](https://reactrouter.com/7.18.7/start/declarative/routing), [Vitest](https://vitest.dev/guide/), and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/). The instructor's allowed scaffold provided the structure for this first checkpoint.

All movies are fictional. This school project is not affiliated with Netflix and does not stream films or collect account/payment information.

## Reflection and presentation

Pending. Write the final 1–2 paragraph reflection from actual development experience, after the app is built and checked. The project plan includes a six-minute demo outline; the live demo must explain state, routing, tests, a real bug fix, and AI assistance accurately.
