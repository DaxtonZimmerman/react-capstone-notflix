# NOTFLIX submission audit

Initially audited December 6 and reverified after the December 7 redesign against the official Day 20 R1–R14 list and Option B supplied in this chat. The initial audit covered application commit 33a9718. The December 7 redesign adds the demo flow and restyled Home/rows/navigation/details; the updated source, tests and production preview were checked again. No Canvas submission was made.

**Result:** R1–R13 technical requirements verified. R14, remaining personal AI-learning entries, and the live presentation remain student work. A two-paragraph README reflection has since been assembled from the three answers Daxton explicitly approved and his supplied slug explanation. The code being functional is not proof of personal understanding.

## R1–R14 evidence

| Requirement                                      | Status                        | Actual evidence                                                                                                                                                                                                               |
| ------------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1: 3–5 pages, dynamic route, Not Found          | Pass                          | Five page components; [App routes](src/App.jsx) include /movies/:slug and wildcard. App/MovieDetails tests and browser deep-link/invalid-route checks pass.                                                                   |
| R2: shared layout and navigation                 | Pass                          | [MainLayout](src/layouts/MainLayout.jsx) renders Navigation, Outlet and Footer; header/mobile/hero navigation checked.                                                                                                        |
| R3: organized components, 3+ reusable with props | Pass                          | components/, pages/, layouts/ exist. MovieCard, MovieGrid, SearchBar, CatalogFilters, SaveButton, ReviewForm, PageIntro and StatusMessage receive props.                                                                      |
| R4: local useState                               | Pass                          | Browse query/genre, Navigation toggle, ReviewForm rating/text/errors/confirmation; input and menu tests.                                                                                                                      |
| R5: Context + useReducer                         | Pass                          | [LibraryContext](src/context/LibraryContext.jsx), [libraryReducer](src/context/libraryReducer.js), and useLibrary share saved IDs/reviews across Browse/details/My List/header. Cross-page tests pass.                        |
| R6: derived state                                | Pass                          | Browse calculates filtered movies/count; Navigation calculates savedIds.length; MyList calculates savedMovies. No separately stored count.                                                                                    |
| R7: controlled validated form                    | Pass                          | [ReviewForm](src/components/ReviewForm.jsx) controls 1–5 rating and 300-character review; visible missing/blank/oversize errors and success. Form tests and browser validation/editing pass.                                  |
| R8: API or structured local data                 | Pass                          | [movies.json](public/data/movies.json) supplies 28 structured fictional titles. useCatalog fetches the file with real loading/error/Retry states. R8 allows structured local data; an OMDb API key is not required.           |
| R9: hooks and custom hook                        | Pass                          | [useCatalog](src/hooks/useCatalog.js) handles loading, validation, Retry and AbortController cleanup; useLibrary reads Context. Effect dependency/abort behavior inspected and tested.                                        |
| R10: two stretches                               | Pass                          | Persisted My List and validated personal reviews; genre/type filtering is an additional stretch.                                                                                                                              |
| R11: 5+ Vitest/RTL tests and manual checklist    | Pass                          | 109 passing cases in 8 files; all required render/routing/form/reducer/user-feature categories. Completed browser checklist in README. Failure paths distinguished as automated.                                              |
| R12: code quality and real history               | Pass for inspected scope      | Organized components, actual feature branches/commits, passing build, and no captured browser errors during the tested flows. Not a claim of exhaustive static analysis.                                                      |
| R13: README and screenshots/live link            | Pass                          | README includes overview/features/stack/setup/test commands/checklist/AI statement and nine real screenshots. Live deployment is optional and absent.                                                                         |
| R14: explain major features/code                 | Pending student demonstration | Daxton supplied a slug explanation and approved written My List/test explanations. A live explanation of the major features, effects/cleanup, validation and persistence still needs rehearsal. Private study guide prepared. |

## Option B core and stretches

| Item                                | Status                    | Evidence                                                                                                                                                                                |
| ----------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search movies                       | Pass                      | Controlled title-only search; case/whitespace normalization and combined filters. bat/fatm correction checked automatically and in browser.                                             |
| Movie cards                         | Pass                      | MovieGrid/MovieCard show original title, poster, genre/type/year and details links; 28 cards render.                                                                                    |
| Loading/error states                | Pass (automated + source) | Catalog tests cover pending fetch, network/HTTP/JSON/shape failures and Retry. StatusMessage renders the states. Failure injection was not manually repeated in the production browser. |
| Dynamic details page                | Pass                      | useParams reads slug, find selects the matching catalog object, and loading/error/unknown-title handling precedes rendering. Different movie/show and refresh checks pass.              |
| Stretch: persisted My List          | Pass                      | Shared add/remove, derived header count, unique IDs, safe storage and remount restoration.                                                                                              |
| Stretch: reviews form               | Pass                      | One editable personal review per slug, rating badge on cards, browser persistence independent of list membership.                                                                       |
| Additional stretch: genre filtering | Pass                      | Genre and movie/show type combine with title search and reset.                                                                                                                          |

## Tests and browser evidence

December 7 rerun: npm test **109 passed / 8 files**; npm run build **passed**. Runtime: Node 24.19.0 / npm 11.17.0. Source/document formatting and links were checked. The earlier December 6 checkpoint had 96 tests; that historical verification remains in the AI log/reflection.

Required test categories have concrete cases:

- Render/routing: App.test.jsx checks the home heading/artwork, Browse/My List navigation, dynamic details and Not Found.
- Form: Reviews.test.jsx checks blank/missing/whitespace/oversized rejection, successful save, edit and displayed review.
- Reducer: libraryReducer.test.js checks immutable ADD_TO_LIST, REMOVE_FROM_LIST and SAVE_REVIEW updates, invalid actions and duplicate prevention.
- Feature: MyList.test.jsx exercises a card save, shared details/header state, saved page display and removal through the UI.
- Reliability: Catalog/MovieDetails/MyList/Reviews suites cover pending/failed loads and Retry, request abort cleanup, malformed/blocked/full storage and remount persistence.

The production preview at 127.0.0.1:4179 passed the main flows at measured widths 375px and 1440px. README records the exact manual checklist. Screenshots were captured from that running build and visually reviewed; the demo review was entered through the form and is labeled demo data. No browser storage was cleared or a pre-existing student review overwritten on the development origin.

Limitations: loading/fetch/storage failure injection is automated rather than a manual live-browser failure exercise. No live-host deep-link refresh is claimed. Device testing used an emulated viewport, not a physical phone or all browser engines.

## Documentation and AI-log corrections

- Replaced stale plan references to a built MovieRow/Hero component and Home catalog/save controls with the actual component tree and supported flows.
- Added five genuine screenshot files and completed the production-preview manual checklist.
- Expanded README’s AI statement to include personal reviews and the actual audit assistance.
- Preserved all seven prior local AI-log entries and their edited prompt fields. Where those fields differ from the earlier committed development record, they are labeled retrospective user-edited wording and accompanied by originalRecordedPrompt. They are not presented as verified original sent prompts.
- Restored the omitted catalog/useCatalog/cards assistance entry from the committed log; this records actual implementation help rather than claiming unaided authorship.
- Recorded Daxton’s supplied learning verbatim: “i understand slug better. it Makes URLs readable, Helps with SEO, and Acts as a route identifier.” This is his reported learning, not evidence that search-engine outcomes were tested.
- After the audit, Daxton approved the bug/My List/test answers. Those three learning entries now record the approved wording and its AI-drafted provenance. The README reflection combines that material with his slug explanation and verified results. Other unfilled learning fields remain pending; detailed teaching stays in private notes.

The genuine AI-correction example remains the bat/battery issue: Daxton identified the unrelated result; Codex narrowed matching to titles and added regression tests. Do not describe the implementation as student-written code or invent a second correction.

## Still required before a complete submission/demo

1. Review the assembled README reflection. It uses the approved search-bug example without inventing a ranking of which bug felt hardest, and accurately attributes automated/browser verification to Codex.
2. Daxton fills remaining personal learning fields in his own words and reviews the preserved retrospective prompt wording/original records.
3. Rehearse a 5–7 minute demo: major flows, actual component tree/routes/state/reducer/data flow, run npm test live, explain one test, and discuss the real correction plus AI assistance. R14 is not marked complete until he can explain the code himself.
4. Daxton reviews the repository and makes the Canvas submission himself when ready. Home rows and the requested demo flow are now implemented. Video previews and live deployment remain optional.

Source requirements: Day 20: Capstone Documentation, supplied in chat, https://mtec.instructure.com/courses/794449/pages/day-20-capstone-documentation . This audit does not claim a new Canvas sign-in or instructor confirmation.

## December 7 redesign recheck

- R1/R2: the same five route/page components and Outlet layout remain. DemoAccess uses dialogs for sign-in and profiles rather than adding page routes. Route changes now reset scroll position.
- R3/R4/R9: Welcome, MovieRow, Icon, DemoAccess, DemoSessionProvider and useDemoSession add organized reusable UI/state. The existing useCatalog and library reducer remain in use.
- R5/R6/R7/R8/R10: the existing shared saved/review library, derived counts/filtering, controlled validated review form, local catalog and required stretches are preserved and covered by the suite.
- R11/R12: 13 new demo/session cases plus the earlier 96 tests pass. The browser checks cover new screens, profiles, field validation, no retained form values, Escape and forward/backward Tab focus, row arrows/links, fresh details scroll position, saves/reviews/refresh, invalid-route recovery and phone/desktop layout. Existing malformed-data/storage failure coverage remains automated. No new account/authentication service was introduced.
- R13: nine screenshots show the actual redesigned production app. README includes the demo behavior and updated counts, while the earlier reflection keeps its dated 96-test checkpoint context.
- R14: written drafts, approval of contribution wording, and a working visual redesign are not marked as a completed live code explanation. Five requested learning-answer drafts are in private notes, awaiting review.

Privacy/behavior boundary: this is a fictional catalog and local profile demo. Only a predefined profile ID is stored in sessionStorage; email/password input is discarded, no authentication request is made, and My List/reviews are shared across those demo profiles. These behaviors are visible in the UI and verified in tests. The sign-out action preserves saved movies/reviews.

## December 7 cinematic opening recheck

- R1/R2. The Home component handles the signed-in home and `/sign-in` with the optional route segment. Browse, MovieDetails, MyList, and NotFound remain separate page components. The normal shared layout uses Outlet, navigation, and footer. Sign-in uses the same Outlet full-screen.
- R3/R4/R7/R9. OpeningIntro renders the CSS 3D scene and owns a timed effect with cleanup. DemoAccess controls the selected profile, PIN, validation, and focus. The catalog and review form keep their own existing behavior.
- R5/R6/R8/R10. The shared library, derived data, JSON catalog, watchlist, reviews, and filters remain covered by the existing tests.
- R11–R13. All 116 tests and the production build pass. Codex verified the timed entry, Escape behavior, PIN validation and success, saved profile refresh, phone layout, and guest navigation. The README checklist and screenshots reflect the new flow.
- R14. The student’s walkthrough and live code explanation remain part of demo preparation.
