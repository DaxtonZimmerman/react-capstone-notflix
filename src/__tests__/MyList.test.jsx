import { StrictMode } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import movies from "../../public/data/movies.json";
import App from "../App";
import { LIBRARY_STORAGE_KEY } from "../context/libraryStorage";

function renderApp(route = "/browse", strict = false) {
  const app = (
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
  return render(strict ? <StrictMode>{app}</StrictMode> : app);
}

function savedLink() {
  return screen.getByRole("link", { name: /^My List/ });
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => movies }),
  );
});

describe("My List", () => {
  test("an empty list explains how to save and links to Browse", async () => {
    const user = userEvent.setup();
    renderApp("/my-list");

    expect(
      await screen.findByRole("heading", {
        name: "Your list is looking suspiciously responsible.",
      }),
    ).toBeInTheDocument();
    expect(savedLink()).toHaveTextContent("My List 0");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Browse titles" }));
    expect(await screen.findByText("28 original titles")).toBeInTheDocument();
  });

  test("saving from a card updates details, the header, and My List without another fetch", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(
      await screen.findByRole("button", {
        name: "Add No Weigh Home to My List",
      }),
    );
    expect(savedLink()).toHaveTextContent("My List 1");
    expect(
      screen.getByRole("button", { name: "Remove No Weigh Home from My List" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("link", { name: "More info about No Weigh Home" }),
    );
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remove No Weigh Home from My List" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(savedLink());
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 saved title")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("removing on details updates the card and empties the saved page", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({ savedIds: ["breadfather"] }),
    );
    renderApp("/movies/breadfather");

    await user.click(
      await screen.findByRole("button", {
        name: "Remove The Breadfather from My List",
      }),
    );
    expect(savedLink()).toHaveTextContent("My List 0");
    await user.click(screen.getByRole("link", { name: /back to browse/i }));
    expect(
      screen.getByRole("button", { name: "Add The Breadfather to My List" }),
    ).toHaveAttribute("aria-pressed", "false");
    await user.click(savedLink());
    expect(
      screen.getByRole("heading", {
        name: "Your list is looking suspiciously responsible.",
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY)).savedIds,
    ).toEqual([]);
  });

  test("adding on details and removing on the saved page keeps the count in sync", async () => {
    const user = userEvent.setup();
    renderApp("/movies/hallway-nine");

    await user.click(
      await screen.findByRole("button", { name: "Add Hallway 9 to My List" }),
    );
    expect(savedLink()).toHaveTextContent("My List 1");
    await user.click(savedLink());
    await user.click(
      screen.getByRole("button", { name: "Remove Hallway 9 from My List" }),
    );

    expect(savedLink()).toHaveTextContent("My List 0");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse titles" }),
    ).toBeInTheDocument();
  });

  test("the derived count follows several saved titles and a card removal", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(
      await screen.findByRole("button", {
        name: "Add No Weigh Home to My List",
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "Add The Breadfather to My List" }),
    );
    expect(savedLink()).toHaveTextContent("My List 2");
    await user.click(
      screen.getByRole("button", { name: "Remove No Weigh Home from My List" }),
    );
    expect(savedLink()).toHaveTextContent("My List 1");
    await user.click(savedLink());
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "The Breadfather", level: 2 }),
    ).toBeInTheDocument();
  });

  test("saved additions and removals survive remounting", async () => {
    const user = userEvent.setup();
    const first = renderApp();
    await user.click(
      await screen.findByRole("button", {
        name: "Add No Weigh Home to My List",
      }),
    );
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY)).savedIds,
      ).toEqual(["no-weigh-home"]),
    );
    first.unmount();

    const second = renderApp("/my-list");
    expect(
      await screen.findByRole("heading", { name: "No Weigh Home", level: 2 }),
    ).toBeInTheDocument();
    expect(savedLink()).toHaveTextContent("My List 1");
    await user.click(
      screen.getByRole("button", { name: "Remove No Weigh Home from My List" }),
    );
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY)).savedIds,
      ).toEqual([]),
    );
    second.unmount();

    renderApp("/my-list");
    expect(
      await screen.findByRole("heading", {
        name: "Your list is looking suspiciously responsible.",
      }),
    ).toBeInTheDocument();
    expect(savedLink()).toHaveTextContent("My List 0");
  });

  test.each(["not valid json", "null", '{"savedIds":{}}'])(
    "invalid saved data recovers without crashing: %s",
    async (stored) => {
      localStorage.setItem(LIBRARY_STORAGE_KEY, stored);
      renderApp("/my-list");

      expect(
        await screen.findByRole("heading", {
          name: "Your list is looking suspiciously responsible.",
        }),
      ).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "saved list could not be read",
      );
      expect(savedLink()).toHaveTextContent("My List 0");
    },
  );

  test("restores only unique, usable IDs that still exist in the catalog", async () => {
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({
        savedIds: [
          "breadfather",
          "breadfather",
          "missing-title",
          null,
          10,
          "../bad",
        ],
      }),
    );
    renderApp("/my-list");

    expect(
      await screen.findByRole("heading", { name: "The Breadfather", level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(savedLink()).toHaveTextContent("My List 1");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Only usable titles were restored",
    );
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY)).savedIds,
      ).toEqual(["breadfather"]),
    );
  });

  test("blocked storage access still allows visit-only saving across pages", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    renderApp();

    await user.click(
      await screen.findByRole("button", {
        name: "Add No Weigh Home to My List",
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("only for this visit");
    await user.click(savedLink());
    expect(
      screen.getByRole("heading", { name: "No Weigh Home", level: 2 }),
    ).toBeInTheDocument();
    expect(savedLink()).toHaveTextContent("My List 1");
  });

  test("failed writes preserve restored titles and let new changes work in memory", async () => {
    const user = userEvent.setup();
    const stored = JSON.stringify({ savedIds: ["breadfather"] });
    localStorage.setItem(LIBRARY_STORAGE_KEY, stored);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    renderApp();

    await user.click(
      await screen.findByRole("button", {
        name: "Add No Weigh Home to My List",
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("only for this visit");
    expect(savedLink()).toHaveTextContent("My List 2");
    await user.click(savedLink());
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);
  });

  test("loading and catalog failure never overwrite a previously saved list", async () => {
    const user = userEvent.setup();
    const stored = JSON.stringify({ savedIds: ["breadfather"] });
    localStorage.setItem(LIBRARY_STORAGE_KEY, stored);
    let rejectRequest;
    fetch.mockImplementationOnce(
      () =>
        new Promise((resolve, reject) => {
          rejectRequest = reject;
        }),
    );
    renderApp("/my-list");

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your saved titles",
    );
    expect(
      screen.queryByText("Your list is looking suspiciously responsible."),
    ).not.toBeInTheDocument();
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);
    await act(async () => rejectRequest(new TypeError("Offline")));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);

    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("heading", { name: "The Breadfather", level: 2 }),
    ).toBeInTheDocument();
    expect(savedLink()).toHaveTextContent("My List 1");
  });

  test("Strict Mode restores the list once without duplicating or erasing titles", async () => {
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({ savedIds: ["hallway-nine"] }),
    );
    renderApp("/my-list", true);

    expect(
      await screen.findByRole("heading", { name: "Hallway 9", level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(savedLink()).toHaveTextContent("My List 1");
    expect(
      JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY)).savedIds,
    ).toEqual(["hallway-nine"]);
  });
});
