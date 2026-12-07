import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "../App";
import movies from "../../public/data/movies.json";
import {
  DEMO_PROFILE_KEY,
  INTRO_SEEN_KEY,
} from "../context/DemoSessionContext";
import { LIBRARY_STORAGE_KEY } from "../context/libraryStorage";
import { INTRO_DURATION } from "../components/OpeningIntro";

function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}
async function openSignIn(user) {
  await user.click(screen.getByRole("link", { name: "Sign in", exact: true }));
  return screen.getByRole("main", { name: "NOTFLIX demo sign-in" });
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
  test("opening home as a guest shows a full-page sign-in with a guest route", async () => {
    const user = userEvent.setup();
    renderApp();
    const page = screen.getByRole("main", { name: "NOTFLIX demo sign-in" });
    expect(
      within(page).getByRole("heading", { name: "Who’s watching?" }),
    ).toHaveFocus();
    expect(
      within(page).getByRole("button", { name: "Snack Club" }),
    ).toBeVisible();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    await user.click(
      within(page).getByRole("link", { name: "Browse as guest" }),
    );
    expect(
      screen.getByRole("heading", { name: "Browse titles" }),
    ).toBeInTheDocument();
    await openSignIn(user);
    expect(
      screen.getByRole("heading", { name: "Who’s watching?" }),
    ).toBeInTheDocument();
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

  test("Tab follows the profile choices and then goes to guest Browse", async () => {
    const user = userEvent.setup();
    renderApp("/sign-in");
    await user.tab();
    expect(screen.getByRole("button", { name: "Snack Club" })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Just Looking" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Browse as guest" })).toHaveFocus();
  });

  test.each(["0000", "9372"])(
    "any four digits open the selected profile without saving the PIN: %s",
    async (code) => {
      const user = userEvent.setup();
      renderApp("/sign-in");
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

  test("Back to profiles resets the PIN and restores the selected button's focus", async () => {
    const user = userEvent.setup();
    renderApp("/sign-in");
    await pickProfile(user);
    await user.type(screen.getByLabelText("Demo PIN"), "196");
    await user.click(screen.getByRole("button", { name: "Back to profiles" }));
    expect(screen.getByRole("button", { name: "Snack Club" })).toHaveFocus();
    await pickProfile(user, "Plot Twist");
    expect(screen.getByLabelText("Demo PIN")).toHaveValue("");
  });

  test("profile selection and sign-out survive remounting in the same tab", async () => {
    const user = userEvent.setup();
    const first = renderApp();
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
      screen.getByRole("heading", { name: "Who’s watching?" }),
    ).toBeInTheDocument();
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
    "invalid stored profile falls back to sign-in: %s",
    async (value) => {
      sessionStorage.setItem(DEMO_PROFILE_KEY, value);
      renderApp();
      expect(
        screen.getByRole("heading", { name: "Who’s watching?" }),
      ).toBeInTheDocument();
      expect(sessionStorage.getItem(DEMO_PROFILE_KEY)).toBeNull();
    },
  );
  test("unavailable session storage keeps the opening and profile usable for the visit", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    vi.useFakeTimers();
    try {
      await act(async () => renderApp());
      await act(async () => vi.advanceTimersByTimeAsync(INTRO_DURATION));
    } finally {
      vi.useRealTimers();
    }
    expect(screen.getByRole("status")).toHaveTextContent("only for this visit");
    await pickProfile(user);
    await enterPin(user);
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Profile: Snack Club" }),
    );
    expect(screen.getByText(/only for this visit/)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Sign out", exact: true }),
    );
    expect(
      screen.getByRole("heading", { name: "Who’s watching?" }),
    ).toBeInTheDocument();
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
  test("home collection errors keep the featured screen visible and Retry restores rows", async () => {
    const user = userEvent.setup();
    fetch.mockRejectedValueOnce(new TypeError("Offline"));
    sessionStorage.setItem(DEMO_PROFILE_KEY, "snack-club");
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(
      screen.getByRole("heading", { name: "No Weigh Home" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("region", { name: "Your next bad decision" }),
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
  test.each(["/", "/sign-in"])(
    "runs once before sign-in on a fresh visit to %s",
    async (route) => {
      sessionStorage.removeItem(INTRO_SEEN_KEY);
      vi.useFakeTimers();
      try {
        const first = await act(async () => renderApp(route));
        const opening = screen.getByRole("main", { name: "NOTFLIX opening" });
        expect(screen.getByRole("status")).toHaveTextContent(
          "opening is playing",
        );
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        fireEvent.keyDown(opening, { key: "Escape" });
        await act(async () => vi.advanceTimersByTimeAsync(INTRO_DURATION - 1));
        expect(opening).toBeInTheDocument();
        expect(
          screen.queryByRole("heading", { name: "Who’s watching?" }),
        ).not.toBeInTheDocument();

        await act(async () => vi.advanceTimersByTimeAsync(1));
        expect(
          screen.getByRole("heading", { name: "Who’s watching?" }),
        ).toHaveFocus();
        expect(sessionStorage.getItem(INTRO_SEEN_KEY)).toBe("1");
        first.unmount();
        await act(async () => renderApp(route));
        expect(
          screen.queryByRole("main", { name: "NOTFLIX opening" }),
        ).not.toBeInTheDocument();
        expect(
          screen.getByRole("heading", { name: "Who’s watching?" }),
        ).toBeInTheDocument();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  test("leaving the opening early clears its timer without recording completion", async () => {
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    vi.useFakeTimers();
    try {
      const entry = await act(async () => renderApp("/sign-in"));
      entry.unmount();
      await act(async () => vi.advanceTimersByTimeAsync(INTRO_DURATION));
      expect(sessionStorage.getItem(INTRO_SEEN_KEY)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
