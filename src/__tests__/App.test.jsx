import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import App from "../App";
import movies from "../../public/data/movies.json";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => movies,
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe("the NOTFLIX routing scaffold", () => {
  test("renders the welcome screen and original catalog", async () => {
    renderApp();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Your next bad.*decision starts here/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Start the demo" }),
    ).toBeInTheDocument();
    const originals = await screen.findByRole("region", {
      name: "Only on NOTFLIX",
    });
    expect(
      within(originals).getByAltText("No Weigh Home parody poster"),
    ).toHaveAttribute("src", "/images/posters/no-weigh-home.jpg");
  });

  test("navigates from the header to Browse", async () => {
    const user = userEvent.setup();
    renderApp();

    const navigation = screen.getByRole("navigation", {
      name: "Main navigation",
    });
    const browseLink = within(navigation).getByRole("link", { name: "Browse" });
    await user.click(browseLink);

    expect(
      screen.getByRole("heading", { level: 1, name: "Browse titles" }),
    ).toBeInTheDocument();
    expect(browseLink).toHaveAttribute("aria-current", "page");
    expect(
      within(navigation).getByRole("link", { name: "Home" }),
    ).not.toHaveAttribute("aria-current");
  });

  test("navigates from the hero button to Browse", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("link", { name: "Browse titles" }));

    expect(
      screen.getByRole("heading", { name: "Browse titles" }),
    ).toBeInTheDocument();
  });

  test("keeps the shared layout when navigating to My List", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("link", { name: /^My List/ }));

    expect(
      screen.getByRole("heading", { name: "My List" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("contentinfo")).getByText(
        "Questionable movies. Unquestionably good snacks.",
      ),
    ).toBeInTheDocument();
  });

  test("renders the movie selected by a dynamic route", async () => {
    renderApp("/movies/no-weigh-home");

    expect(
      await screen.findByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(movies[0].description)).toBeInTheDocument();
  });

  test("shows Not Found for an unknown page and links back home", async () => {
    const user = userEvent.setup();
    renderApp("/does-not-exist");

    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Back to home" }));

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Your next bad.*decision starts here/i,
      }),
    ).toBeInTheDocument();
  });

  test("toggles the menu expanded state", async () => {
    const user = userEvent.setup();
    renderApp();
    const toggle = screen.getByRole("button", { name: "Open menu" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Close menu");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("closes the menu when a navigation link is selected", async () => {
    const user = userEvent.setup();
    renderApp();
    const toggle = screen.getByRole("button", { name: "Open menu" });

    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: /^My List/ }));

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("heading", { name: "My List" }),
    ).toBeInTheDocument();
  });
});
