# NOTFLIX React Final — Project Plan

Planned December 6, 2026; implementation notes updated after the final audit. Original milestones are retained as planning history. See SUBMISSION_AUDIT.md and README for current verified status and remaining personal work.

## Project selection

- **Project:** NOTFLIX, rebuilt in React from the original parody movie project.
- **Option:** B — Movie App. Its search, cards, loading/error handling, and dynamic details page match Option B. R8 expressly allows structured local data.
- **Problem it solves:** Gives visitors one place to browse fictional movies, find something interesting, save titles, and leave a personal rating or review.
- **Audience:** People who enjoy the original parody catalog and classmates viewing the project.
- **Core idea:** A fictional streaming-style catalog with the original NOTFLIX design, searchable titles, individual details pages, and a saved personal list.

The original remains at `/Users/daxtonzimmerman/Desktop/Web Dev/Websites/Notflix`. The new capstone goes in this folder, separate from both that site and the Day 9 Movie Explorer app.

## Keep the parts Daxton liked

- Original NOTFLIX name, red/black theme, Archivo type, and big No Weigh Home hero. Scrolling home poster rows were added in the December 7 visual redesign.
- The 28 fictional titles, descriptions, posters, and matching banner images.
- Home, Browse, and My List navigation; movie/show filtering in Browse, mobile navigation, and keyboard focus states.
- Search and genre filters.

Port the interface into readable React components. Do not transplant the old DOM-manipulation script into a giant React component. The existing preview is an artwork demonstration, not a playable film. Restore it after the core, required stretches, and tests are complete if time allows.

## Core features — finish and test first

1. Load the original fictional catalog from a local JSON file and render movie cards.
2. Search by title; preserve genre/type filtering as an additional filter.
3. Open a real details route for a title, such as `/movies/no-weigh-home`.
4. Show actual loading, friendly load errors with Retry, and empty-search messages. Fetch the local JSON rather than introducing a movie API that replaces the parody catalog. Do not add fake waiting timers.
5. Provide working navigation and a Not Found page, including an unknown movie slug.

## Required stretch features

1. **Saved My List:** Add and remove titles from cards or details. Header count and My List stay in sync. Save the list in localStorage so it survives refresh.
2. **Personal ratings and reviews:** A controlled details-page form accepts a rating from 1–5 and a nonblank review of at most 300 characters. Show a visible field error for invalid submission. Save one editable review per title on this browser; show its rating on cards and its text on details.

Genre filtering is another listed stretch feature, but the two above are the primary commitments. Watched tracking, real accounts, streaming, and a backend are outside the required build. Consider extras only after the required app is finished.

## Pages and routes

Five page components cover the complete app. Movies and Shows are filtered views of Browse, rather than extra page components.

| Page         | Route           | What visitors see                                                                     |
| ------------ | --------------- | ------------------------------------------------------------------------------------- |
| Home         | `/`, `/sign-in` | Featured hero and rows for a selected profile, or the full-screen demo entry          |
| Browse       | `/browse`       | Search, genre filter, and catalog; Movies/Shows link to `?type=movie` or `?type=show` |
| MovieDetails | `/movies/:slug` | Matching banner, title information, My List button, and review form                   |
| MyList       | `/my-list`      | Saved titles, ratings, remove buttons, and an empty-list prompt                       |
| NotFound     | `*`             | Unknown-page message and a working home link                                          |

`MainLayout` holds the navigation, footer, and `<Outlet />`. A missing movie slug shows a separate Movie not found message with a Browse link. On any deployment, verify that direct details links and refreshing them work with the chosen host's routing setup.

## Architecture sketch

```text
BrowserRouter (main.jsx)
└ App
  └ LibraryProvider (Context + useReducer; catalog, saved IDs, reviews)
    └ DemoSessionProvider (local demo profile and opening completion)
      └ Routes → MainLayout
      ├ Navigation
      ├ Outlet
      │ ├ Home → DemoAccess + OpeningIntro, or featured hero + MovieRow → MovieCard
      │ ├ Browse → SearchBar + CatalogFilters + MovieGrid → MovieCard
      │ ├ MovieDetails → SaveButton + ReviewForm + StatusMessage
      │ ├ MyList → MovieGrid → MovieCard
      │ └ NotFound → PageIntro
      └ Footer
```

Reusable components with props include MovieCard(movie), MovieGrid(movies), SearchBar(value, onChange), CatalogFilters, SaveButton(movie), ReviewForm(movie), PageIntro, and StatusMessage(children, isError, onRetry). MovieRow displays the streaming rows. Home also serves the optional `sign-in` route segment. MainLayout renders its Outlet full-screen on that URL.

```text
public/
  data/movies.json        original fictional catalog
  images/                original posters and banners
src/
  components/            Navigation, DemoAccess, OpeningIntro, MovieRow, Icon,
                         MovieCard, MovieGrid, SearchBar,
                         CatalogFilters, SaveButton, ReviewForm,
                         PageIntro, StatusMessage, Footer
  pages/                 Home, Browse, MovieDetails, MyList, NotFound
  layouts/               MainLayout
  context/               LibraryContext, DemoSessionContext, libraryReducer, libraryStorage,
                         reviewValidation
  hooks/                 useCatalog, useLibrary, useDemoSession
  __tests__/             eight Vitest / React Testing Library suites
  App.jsx
  main.jsx
  setupTests.js
```

## State map

| State/value                            | Where it lives                              | Why                                                                        |
| -------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| Search text and genre                  | Browse, using useState                      | Only that view needs the active filter inputs; SearchBar receives props    |
| Review rating, text, validation errors | ReviewForm, using useState                  | Draft input belongs to the form until a valid submit                       |
| Mobile menu open/closed                | Navigation, using useState                  | Local UI toggle                                                            |
| Catalog, loading, load error, retry    | useCatalog                                  | Custom hook owns the local JSON fetch and status handling                  |
| savedIds and reviewsById               | LibraryProvider, using Context + useReducer | Cards, details, header, and My List use the same library                   |
| Visible titles and saved count         | Calculated during rendering                 | Derived values; do not keep duplicate state or update filters in an effect |

Reducer actions: `ADD_TO_LIST`, `REMOVE_FROM_LIST`, and `SAVE_REVIEW`. Adding the same ID twice must not create duplicates. Removing a saved title should preserve its review. The reducer stays pure; storage writes belong in an effect in the provider.

`useCatalog` handles fetch, response/JSON checks, loading, error, Retry, and request cleanup. `useLibrary` provides access to the shared library. The provider reads validated saved data once and persists changes. Invalid JSON or unavailable storage must not crash the app; explain if changes can only be kept for the current visit. Choose a separate capstone storage key so testing does not overwrite the original site's saved list.

## R1–R14 coverage

This map describes the intended evidence. Implementation and verification through checkpoint 6 are recorded in the current status below; personal ownership, reflection, and final submission preparation still need student review.

| Requirement                                                             | Planned evidence                                                                                          |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| R1 — 3–5 pages, dynamic route, Not Found                                | Five page components and the routes above; routing tests and direct-link checks                           |
| R2 — shared layout/navigation                                           | MainLayout with Outlet; header links work on every page                                                   |
| R3 — organized functional components, 3+ reusable components with props | components/, pages/, layouts/; MovieCard, MovieGrid, SearchBar, StatusMessage                             |
| R4 — local state                                                        | Controlled search/review inputs and mobile navigation toggle                                              |
| R5 — Context + useReducer                                               | Shared library used by Browse cards, details, header, and My List                                         |
| R6 — derived value                                                      | Filtered titles and saved count computed from current state                                               |
| R7 — validated controlled form                                          | Rating/review form, visible errors, and successful valid submission                                       |
| R8 — API or structured local data                                       | Local movies.json with original catalog; real fetch loading/error/Retry states also satisfy Option B core |
| R9 — custom hook                                                        | useCatalog for data fetching; useLibrary for shared library access                                        |
| R10 — two stretches                                                     | localStorage My List and personal review form                                                             |
| R11 — 5+ tests and completed manual checklist                           | Vitest + React Testing Library; tests and checks below, recorded only after execution                     |
| R12 — code quality                                                      | Small named components, no app console errors, feature branches and genuine incremental commits           |
| R13 — documentation                                                     | README with overview/features/stack/setup/test commands/checklist/screenshots or optional deployment      |
| R14 — ownership                                                         | Daxton can explain each component, route, hook, state choice, reducer action, test, and bug fix           |

## Automated testing plan

Use Vitest, React Testing Library, jest-dom, and user-event. Keep BrowserRouter in main.jsx so App can be tested using MemoryRouter. Use controlled test data and mocked fetch responses; tests should not depend on an outside service being available.

1. **Render:** Home renders its main heading/artwork; Browse renders the catalog after loading.
2. **Routing:** Clicking My List displays that page; a card opens its matching dynamic details page.
3. **Form validation:** Blank review/invalid rating displays a visible error and does not save. Valid input saves and displays the review.
4. **Reducer:** ADD_TO_LIST and REMOVE_FROM_LIST return the expected new state without mutating the previous state; check duplicate prevention too.
5. **User feature:** Save a title from its card, navigate to My List, see that exact title, then remove it and see the count update.
6. **Search:** A query and genre/type filter produce matching cards; a nonmatch shows the empty state.
7. **Data failure:** A failed catalog request shows a useful message; Retry recovers when the next response succeeds.
8. **Persistence:** Save a title and review, unmount/remount, and verify both restore from storage. Also cover malformed saved data.
9. **Bad routes:** Unknown paths and unknown movie slugs show Not Found without crashing.

Start the scaffold with one passing smoke test. Add the other tests alongside features. Before every feature commit, run its tests and relevant manual checks; run the full suite and production build before merging. These are planned test groups; the final suite must report at least five actual passing tests.

## Manual checklist

The completed final checklist is maintained in README.md. It records the production-preview checks actually run, and distinguishes automated failure-path checks from manual browser checks. Do not use the original planning checklist as the final evidence. Deployment is optional and has not been performed.

## Build order and checkpoints

**Setup / Day 20:** Review this plan together. Create `react-capstone-notflix` on GitHub when starting the app; scaffold Vite React, the five placeholder pages, shared layout/navigation, .gitignore, and testing tools. Get one smoke test passing and the build working before pushing the setup. The allowed starter provides structure only.

**Day 21 — core first:** Move the original catalog into structured data; build and explain MovieCard and MovieRow; implement Home, Browse/search, details, loading/error/Retry, and Not Found. Write render, routing, search, and load-failure tests. Check original visual references rather than redesigning.

**Day 22 — shared state and stretches:** Build the library reducer and provider, then My List persistence. Add the validated review form and review display. Write reducer, form, save/remove, and persistence tests.

**Day 23 — verify and polish:** Complete the manual checklist on phone and desktop, fix errors and accessibility issues, and compare the result with the original. Restore the existing artwork preview only if required work is finished; add checks for pause, closing, and timer cleanup if it is included.

**Day 24 — submission preparation:** Run all tests and the production build. Finish README, screenshots or optional live link, accurate AI log, and a reflection based on Daxton's actual experience. Rehearse the demo and code explanation.

**Day 25 — presentation:** Give the 5–7 minute demo and run tests live.

These labels follow the course milestones, not a claim that four calendar days remain. The assignment pasted in chat says Monday at 11:59 p.m.; confirm its actual Canvas due date. If that is December 7, prioritize core features, the two required stretches, tests, and documentation before optional preview/polish work. Never mark unfinished work as passed to fit a deadline.

## AI and ownership plan

- AI will be used as a planning, explanation, focused debugging, review, and testing aid. Work on one small piece at a time, following Part 7.
- Before accepting generated code, Daxton reads it, runs it, explains its inputs/state/events/output, and changes anything he does not understand. Do not generate a complete core solution in one request.
- The original project's README already discloses AI assistance with artwork and implementation. Carry that provenance forward; do not label the inherited work as entirely unaided or use the “No AI tools were used” statement.
- Record actual dated prompts, what AI produced, what was kept/changed/rejected, verification, and Daxton's own learning in AI_USE_LOG.json. The starting log records planning only; it does not claim feature code or passing tests.
- Capture one real correction or improvement to AI-produced code during development, with before/after behavior and a test. Do not invent a bug, a correction, or a personal reflection. Choosing the original project over the earlier Movie Explorer suggestion is a planning correction, not yet that code example.
- Use real feature branches and commits as work happens; test assisted features before committing. Do not reconstruct or backdate a history.
- The guide permits rebuilding a JavaScript final under Option D, which needs instructor approval. This plan matches the published Option B feature set; if the instructor classifies this particular rebuild as Option D, record that approval at the project checkpoint.

## Presentation plan — about six minutes

- 0:00–1:00: Explain the idea and show the original NOTFLIX look.
- 1:00–2:30: Search, open details, save a title, submit a review, and show persistence.
- 2:30–3:30: Explain the component tree, routes, local/shared/derived state, and reducer actions.
- 3:30–4:30: Run tests and explain one test in ordinary language.
- 4:30–5:30: Show a real bug and fix, plus one AI suggestion Daxton corrected or improved.
- 5:30–6:00: Explain what Daxton learned and what he would improve next; allow time for questions.

## Current status and next task

Completed December 6: catalog/search/details, persisted My List, and personal ratings/reviews. LibraryProvider shares the existing useCatalog result and a Context/useReducer library across routes. ReviewForm keeps rating, text, errors, and confirmation local until a valid SAVE_REVIEW action. Reviews are keyed by slug so edits replace one entry. Membership changes preserve reviews; review changes preserve saved IDs and other reviews. Cards show personal ratings. A slug key resets the form when the selected movie changes.

The same storage object persists savedIds and reviewsById. Old list-only data remains compatible. Validation is shared between the form, reducer, and restoration. Damaged entries are handled independently, catalog loading/failure never overwrites stored data, and blocked/full storage keeps visit-only interactions usable with a warning.

All 96 tests and the production build passed before the review commit. The 31 added cases cover reducer review actions plus validation, saving/editing, movie separation, route draft reset, card ratings, persistence, preservation of My List, old data, malformed data, and blocked/failed storage. Existing 65 cases still pass. Browser checks verified blank/whitespace errors, saving/editing with keyboard submission, prefilled values after refresh, a rated My List card, review retention after removal, an empty form for another title, no horizontal overflow at 375px/1440px, and no captured console errors. Storage failure injection remains automated rather than a live manual browser check. The in-app browser retains a clearly labeled test review for No Weigh Home; it is not source data or a student opinion.

**Final audit completed:** All technical requirements R1–R13 and Option B core/stretch features have current evidence in SUBMISSION_AUDIT.md. All 96 tests and the production build passed again. The main flows were repeated in the production preview, five screenshots were captured, README/checklist and stale architecture descriptions were corrected, original prompt records were distinguished from user-edited wording, and the omitted catalog AI entry was restored while preserving existing entries.

**Approved-answer update:** A two-paragraph README reflection now uses Daxton’s approved bug/My List/test answers, his own slug explanation, and verified audit facts. The three approved learning entries are recorded with their AI-drafted/approved provenance. **Remaining student work:** Review the assembled reflection and remaining unfilled learning entries, review log wording, and rehearse the 5–7 minute demo/code explanation. Full R14 ownership is not yet demonstrated. No Canvas submission was made. Home poster rows, previews and live hosting remain optional.

## References

- [Day 20: Capstone Documentation](https://mtec.instructure.com/courses/794449/pages/day-20-capstone-documentation), supplied in chat and checked on the visible course page December 6, 2026.
- Original source: `/Users/daxtonzimmerman/Desktop/Web Dev/Websites/Notflix/index.html`, `js/script.js`, and `README.md`.
- [React: Scaling Up with Reducer and Context](https://react.dev/learn/scaling-up-with-reducer-and-context).
- [React Router: Declarative Routing](https://reactrouter.com/start/declarative/routing).
- [Vite: Getting Started](https://vite.dev/guide/).

## December 7 visual redesign checkpoint

Added the Netflix-style visual direction requested by Daxton using the existing NOTFLIX name/catalog/artwork: poster-wall welcome, demo sign-in/profile dialogs, featured home with horizontal movie rows, consistent cards/navigation/details/reviews, and responsive styling replacing the earlier stylesheet. The public Netflix landing/profile help pages were used only as visual references; no Netflix assets, backend or real account flow was integrated.

The demo stores a static profile ID in sessionStorage. It discards form fields and makes no sign-in request. Profiles deliberately share the existing saved-list/review library, explained in the UI. Sign-out does not wipe that library. There are still five page routes. New native-dialog/focus handling and route scroll reset were checked in browser and tests.

109 tests / 8 files and the production build pass. Thirteen new cases cover the demo/session/home-row behavior. One cold-restoration test timing assumption was corrected to wait for the persistence effect. Nine real screenshots were refreshed/captured. Technical R1–R13 stay covered; R14 and remaining student learning review are not marked complete by the redesign. Five learning-answer drafts were requested and saved in private notes for review. The revised contribution statement was approved by Daxton, with the detailed assistance log retained.

## December 7 cinematic opening checkpoint

The sign-in page replaced the welcome screen and profile dialog. A CSS 3D scene builds the N from three rectangular solids with separate shaded faces. The camera moves continuously from a close-up to the sign-in composition, with the same scene mounted for the transition. An effect owns the 6.2-second timer and removes it on unmount. The profile choices only render after completion.

Home handles both entry URLs through the optional `sign-in` path segment. On completion, the demo session stores the flag for that tab. PIN entry still only selects a demo profile. Codex verified 116 tests, a production build, and the opening, PIN, refresh, and guest flows at desktop and phone widths.
