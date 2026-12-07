import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "../App";
import movies from "../../public/data/movies.json";
import { DEMO_PROFILE_KEY } from "../context/DemoSessionContext";
import { LIBRARY_STORAGE_KEY } from "../context/libraryStorage";
import { INTRO_SEEN_KEY } from "../components/OpeningIntro";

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
  return screen.getByRole("dialog", { name: "Who’s watching?" });
}
async function pickProfile(user, name = "Snack Club") {
  await user.click(screen.getByRole("button", { name, exact: true }));
}

async function enterPin(user, code = "1837") {
  await user.type(screen.getByLabelText("Demo PIN"), code);
  await user.click(screen.getByRole("button", { name: "Continue" }));
}
beforeEach(() =>
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => movies }),
  ),
);

describe("the local demo sign-in and profiles", () => {
  test("the welcome CTA opens the profile picker and closing restores focus", async () => {
    const user = userEvent.setup();
    renderApp();
    const start = screen.getByRole("button", { name: "Start the demo" });
    await user.click(start);
    const dialog = screen.getByRole("dialog", { name: "Who’s watching?" });
    expect(
      within(dialog).getByText(/share this browser’s My List and reviews/),
    ).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(
      within(dialog).getByRole("button", { name: "Close demo sign-in" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(start).toHaveFocus();
  });

  test.each(["", "123", "12345", "1A34"])(
    "rejects a PIN that is not exactly four digits: %j",
    async (code) => {
      const user = userEvent.setup();
      renderApp("/browse");
      await openSignIn(user);
      await pickProfile(user);
      const input = screen.getByLabelText("Demo PIN");
      expect(input).toHaveFocus();
      if (code) await user.type(input, code);
      await user.click(screen.getByRole("button", { name: "Continue" }));
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Enter exactly four digits.",
      );
      expect(input).toHaveFocus();
      expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBeNull();
    },
  );

  test("Tab wraps between the dialog's last and first controls", async () => {
    const user = userEvent.setup();
    renderApp();
    await openSignIn(user);
    const last = screen.getByRole("button", { name: "Just Looking" });
    last.focus();
    await user.tab();
    expect(
      screen.getByRole("button", { name: "Close demo sign-in" }),
    ).toHaveFocus();
    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  test.each(["0000", "9372"])(
    "any four digits open the selected profile without saving the PIN: %s",
    async (code) => {
      const user = userEvent.setup();
      renderApp();
      await openSignIn(user);
      await pickProfile(user);
      await enterPin(user, code);
      expect(screen.queryByLabelText("Demo PIN")).not.toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
      ).toBeInTheDocument();
      expect(
        screen.getByAltText(
          "An unprepared rooftop hero with a pizza and a questionable escape plan",
        ),
      ).toHaveAttribute("src", "/images/banners/no-weigh-home.jpg");
      expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBe("snack-club");
      expect(
        JSON.stringify({ ...localStorage, ...sessionStorage }),
      ).not.toContain(code);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        "/data/movies.json",
        expect.any(Object),
      );
    },
  );

  test("back and cancel discard the entered demo PIN", async () => {
    const user = userEvent.setup();
    renderApp();
    const dialog = await openSignIn(user);
    await pickProfile(user);
    await user.type(screen.getByLabelText("Demo PIN"), "196");
    await user.click(screen.getByRole("button", { name: "Back to profiles" }));
    await pickProfile(user, "Plot Twist");
    expect(screen.getByLabelText("Demo PIN")).toHaveValue("");
    await user.type(screen.getByLabelText("Demo PIN"), "3872");
    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));
    await openSignIn(user);
    await pickProfile(user);
    expect(screen.getByLabelText("Demo PIN")).toHaveValue("");
  });

  test("profile selection and sign-out survive remounting in the same tab", async () => {
    const user = userEvent.setup();
    const first = renderApp();
    await openSignIn(user);
    await pickProfile(user, "Plot Twist");
    await enterPin(user);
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
    await pickProfile(user, "Just Looking");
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
    expect(screen.getByRole("dialog")).toHaveTextContent("only for this visit");
    await pickProfile(user);
    await enterPin(user);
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

describe("the NOTFLIX opening", () => {
  test("can be skipped and does not replay after remounting in the tab", async () => {
    const user = userEvent.setup();
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    const first = renderApp();
    const intro = screen.getByRole("dialog", {
      name: "NOTFLIX opening animation",
    });
    await user.click(within(intro).getByRole("button", { name: "Skip intro" }));
    expect(intro).not.toBeInTheDocument();
    first.unmount();
    renderApp();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await screen.findByRole("region", { name: "Only on NOTFLIX" });
  });

  test("clears automatically when its run time ends", async () => {
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    vi.useFakeTimers();
    try {
      await act(async () => renderApp());
      expect(
        screen.getByRole("dialog", { name: "NOTFLIX opening animation" }),
      ).toBeInTheDocument();
      await act(async () => vi.advanceTimersByTimeAsync(2200));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  test("respects the browser’s reduced-motion preference", async () => {
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    renderApp();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await screen.findByRole("region", { name: "Only on NOTFLIX" });
  });
});
