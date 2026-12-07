import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "../App";
import movies from "../../public/data/movies.json";
import { DEMO_PROFILE_KEY } from "../context/DemoSessionContext";
import { LIBRARY_STORAGE_KEY } from "../context/libraryStorage";

function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}
async function openSignIn(user) {
  await user.click(
    screen.getByRole("button", { name: "Sign in", exact: true }),
  );
  return screen.getByRole("dialog", { name: "Sign in." });
}
async function pickProfile(user, name = "Snack Club") {
  await user.click(screen.getByRole("button", { name: "Use a demo profile" }));
  await user.click(screen.getByRole("button", { name, exact: true }));
}
beforeEach(() =>
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => movies }),
  ),
);

describe("the local demo sign-in and profiles", () => {
  test("the welcome CTA opens the clearly labeled demo form", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole("button", { name: "Start the demo" }));
    const dialog = screen.getByRole("dialog", { name: "Sign in." });
    expect(within(dialog).getByText(/use made-up details/)).toBeInTheDocument();
    expect(within(dialog).getByText(/never sent or saved/)).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(
      within(dialog).getByRole("button", { name: "Close demo sign-in" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(
      screen.getByRole("button", { name: "Start the demo" }),
    ).toHaveFocus();
  });
  test("invalid and missing demo fields show errors without opening profiles", async () => {
    const user = userEvent.setup();
    renderApp("/browse");
    const dialog = await openSignIn(user);
    await user.click(
      within(dialog).getByRole("button", { name: "Sign in to demo" }),
    );
    expect(within(dialog).getAllByRole("alert")).toHaveLength(2);
    await user.type(screen.getByLabelText("Demo email"), "not-an-email");
    await user.type(screen.getByLabelText("Made-up password"), "   ");
    await user.click(screen.getByRole("button", { name: "Sign in to demo" }));
    expect(screen.getByLabelText("Demo email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Made-up password")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBeNull();
  });
  test("Tab wraps between the dialog's last and first controls", async () => {
    const user = userEvent.setup();
    renderApp();
    await openSignIn(user);
    const last = screen.getByRole("button", { name: "Use a demo profile" });
    last.focus();
    await user.tab();
    expect(
      screen.getByRole("button", { name: "Close demo sign-in" }),
    ).toHaveFocus();
    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });
  test("fake sign-in leads to profiles, discards fields, and makes no authentication request", async () => {
    const user = userEvent.setup();
    renderApp();
    await openSignIn(user);
    await user.type(screen.getByLabelText("Demo email"), "demo@notflix.local");
    const password = screen.getByLabelText("Made-up password");
    await user.type(password, "pretend-password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(
      screen.getByRole("button", { name: "Show made-up password" }),
    );
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Sign in to demo" }));
    expect(
      screen.getByRole("dialog", { name: "Who’s watching?" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Made-up password")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Snack Club", exact: true }),
    );
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(
        "An unprepared rooftop hero with a pizza and a questionable escape plan",
      ),
    ).toHaveAttribute("src", "/images/banners/no-weigh-home.jpg");
    expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBe("snack-club");
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toMatch(
      /demo@|pretend-password/,
    );
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("/data/movies.json", expect.any(Object));
  });
  test("canceling the dialog clears entered values before the next open", async () => {
    const user = userEvent.setup();
    renderApp();
    const dialog = await openSignIn(user);
    await user.type(
      screen.getByLabelText("Demo email"),
      "unused@notflix.local",
    );
    await user.type(screen.getByLabelText("Made-up password"), "discard-me");
    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await openSignIn(user);
    expect(screen.getByLabelText("Demo email")).toHaveValue("");
    expect(screen.getByLabelText("Made-up password")).toHaveValue("");
  });
  test("profile selection and sign-out survive remounting in the same tab", async () => {
    const user = userEvent.setup();
    const first = renderApp();
    await openSignIn(user);
    await pickProfile(user, "Plot Twist");
    first.unmount();
    const second = renderApp();
    expect(
      screen.getByRole("button", { name: "Profile: Plot Twist" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Profile: Plot Twist" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Sign out", exact: true }),
    );
    expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBeNull();
    second.unmount();
    renderApp();
    expect(
      screen.getByRole("button", { name: "Start the demo" }),
    ).toBeInTheDocument();
    await screen.findByRole("region", { name: "Only on NOTFLIX" });
  });
  test("profile switching and sign-out preserve the shared saved list and reviews", async () => {
    const user = userEvent.setup();
    const library = {
      savedIds: ["breadfather"],
      reviewsById: { breadfather: { rating: 4, text: "Keep this review." } },
    };
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(library));
    sessionStorage.setItem(DEMO_PROFILE_KEY, "snack-club");
    renderApp();
    await screen.findByRole("region", { name: "My List" });
    await user.click(
      screen.getByRole("button", { name: "Profile: Snack Club" }),
    );
    await user.click(screen.getByRole("button", { name: "Switch profile" }));
    expect(
      screen.getByText(/share this browser’s My List and reviews/),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Just Looking", exact: true }),
    );
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 1",
    );
    await user.click(
      screen.getByRole("button", { name: "Profile: Just Looking" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Sign out", exact: true }),
    );
    expect(JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY))).toEqual(
      library,
    );
  });
  test.each(["not-a-profile", '{"email":"not-a-profile"}'])(
    "invalid stored profile falls back to the welcome screen: %s",
    async (value) => {
      sessionStorage.setItem(DEMO_PROFILE_KEY, value);
      renderApp();
      expect(
        screen.getByRole("button", { name: "Start the demo" }),
      ).toBeInTheDocument();
      expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBeNull();
      await screen.findByRole("region", { name: "Only on NOTFLIX" });
    },
  );
  test("unavailable session storage keeps the profile flow usable for the visit", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    renderApp();
    await openSignIn(user);
    await user.click(
      screen.getByRole("button", { name: "Use a demo profile" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("only for this visit");
    await user.click(
      screen.getByRole("button", { name: "Snack Club", exact: true }),
    );
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Profile: Snack Club" }),
    );
    expect(screen.getByText(/only for this visit/)).toBeInTheDocument();
  });
  test("home rows save through the shared library and show links reach the filtered catalog", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem(DEMO_PROFILE_KEY, "snack-club");
    renderApp();
    const row = await screen.findByRole("region", {
      name: "Your next bad decision",
    });
    await user.click(
      within(row).getByRole("button", { name: "Add No Weigh Home to My List" }),
    );
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 1",
    );
    const savedRow = screen.getByRole("region", { name: "My List" });
    expect(
      within(savedRow).getByRole("heading", { name: "No Weigh Home" }),
    ).toBeInTheDocument();
    const shows = screen.getByRole("region", { name: "One more episode" });
    await user.click(within(shows).getByRole("link", { name: "Explore all" }));
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveValue("show");
    expect(screen.getAllByRole("article")).toHaveLength(4);
  });
  test("home collection errors keep the welcome screen usable and Retry restores rows", async () => {
    const user = userEvent.setup();
    fetch.mockRejectedValueOnce(new TypeError("Offline"));
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(
      screen.getByRole("button", { name: "Start the demo" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("region", { name: "Only on NOTFLIX" }),
    ).toBeInTheDocument();
  });
  test("opening details from a home row scrolls the new page to its start", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem(DEMO_PROFILE_KEY, "snack-club");
    renderApp();
    const row = await screen.findByRole("region", {
      name: "Your next bad decision",
    });
    window.scrollTo.mockClear();
    await user.click(
      within(row).getByRole("link", {
        name: "More info about The Breadfather",
      }),
    );
    expect(
      screen.getByRole("heading", { name: "The Breadfather", level: 1 }),
    ).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  });
});
