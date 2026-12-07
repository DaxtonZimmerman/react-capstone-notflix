# NOTFLIX — Important Lines

## Checkpoint 1: routing and the shared layout

The first piece is the app's structure. The catalog and saved-movie features come later. Eight scaffold tests and the production build passed on December 6, 2026.

### 1. BrowserRouter lets the app respond to its address

In `src/main.jsx`:

```jsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

This connects React Router to the browser address and history. The router is outside App, so all of App's links and routes can use it. A Link changes the route without loading a separate HTML page.

### 2. Route chooses the page

In `src/App.jsx`:

```jsx
<Route path="/" element={<MainLayout />}>
  <Route index element={<Home />} />
  <Route path="browse" element={<Browse />} />
  <Route path="movies/:slug" element={<MovieDetails />} />
  <Route path="my-list" element={<MyList />} />
  <Route path="*" element={<NotFound />} />
</Route>
```

- MainLayout is the parent shared by these pages.
- `index` means Home appears at the parent's address, `/`.
- `browse` matches `/browse`.
- `:slug` is a changing part of an address. Both `/movies/no-weigh-home` and `/movies/breadfather` use MovieDetails.
- `*` handles addresses that do not match another route.

An unknown movie slug still matches the details route. Once the catalog exists, that page must check whether the slug identifies a real title. The wildcard alone cannot make that check.

### 3. Outlet is where the selected page appears

In `src/layouts/MainLayout.jsx`:

```jsx
<Navigation />
<main id="main-content" tabIndex={-1}>
  <Outlet />
</main>
<Footer />
```

The header/footer stay in the shared layout. The matching child page appears at Outlet. For `/browse`, that child is Browse. Removing Outlet would leave the shared header/footer but stop the page content from appearing.

The skip link points to `main-content`. `tabIndex={-1}` lets the main area receive focus without adding it to the normal Tab sequence.

### 4. useParams reads the changing part

In `src/pages/MovieDetails.jsx`:

```jsx
const { slug } = useParams();
```

For `/movies/no-weigh-home`, `slug` is the string `"no-weigh-home"`. It is not the movie object. The next piece will use that string to find the matching movie in the catalog.

### 5. useState remembers whether the menu is open

In `src/components/Navigation.jsx`:

```jsx
const [isOpen, setIsOpen] = useState(false);
```

`isOpen` is the current value. `setIsOpen` changes that value and tells React to render again. It starts false. Clicking the toggle flips it, and choosing a link calls closeMenu to set it back to false.

```jsx
aria-expanded={isOpen}
onClick={() => setIsOpen(!isOpen)}
```

`!isOpen` means the opposite of the current value. The same state controls the menu's open class, accessible expanded state, and button label. We do not separately store three values that could disagree.

### 6. The test acts like someone using the navigation

In `src/__tests__/App.test.jsx`:

```jsx
const browseLink = within(navigation).getByRole("link", { name: "Browse" });
await user.click(browseLink);

expect(
  screen.getByRole("heading", { level: 1, name: "Browse titles" }),
).toBeInTheDocument();
```

The test finds the actual Browse link, clicks it, and checks for the page heading a visitor should see. `await` lets the click and resulting React updates finish before the assertion. If the route, link, or Outlet breaks, this behavior test fails.

The test helper supplies MemoryRouter instead of BrowserRouter. It controls the starting route inside the test without changing a real browser's address. Tests run in jsdom, so they do not replace the separate browser checks for layout, keyboard use, or whether an image really loads.

## Explain these before moving to the next piece

1. At `/my-list`, what stays in MainLayout and what appears inside Outlet?
2. At `/movies/breadfather`, what value does useParams return for slug?
3. Why is a movie object different from its slug?
4. What behavior is the navigation test checking?

These are practice prompts, not recorded answers or a claim that Daxton has already demonstrated understanding. The AI log's learning entry stays open for his own explanation.

Next checkpoint: load the original structured movie catalog, build the first MovieCard, and add tests for actual catalog behavior.
