import {
  act,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import movies from "../../public/data/movies.json";
import App from "../App";
import { LIBRARY_STORAGE_KEY } from "../context/libraryStorage";

function renderApp(route = "/movies/no-weigh-home") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

async function readyForm() {
  return screen.findByRole("button", { name: "Save review" });
}

async function saveReview(user, rating, text) {
  await user.selectOptions(
    screen.getByRole("combobox", { name: "Rating" }),
    String(rating),
  );
  await user.clear(screen.getByRole("textbox", { name: "Review" }));
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
  await user.click(screen.getByRole("button", { name: "Save review" }));
}

function storedLibrary() {
  return JSON.parse(localStorage.getItem(LIBRARY_STORAGE_KEY));
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => movies }),
  );
});

describe("personal reviews", () => {
  test("blank submission shows both field errors and saves nothing", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await readyForm());
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByText("Choose a rating from 1 to 5.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(screen.getByText("Write a review before saving.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(storedLibrary().reviewsById).toEqual({});
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  test("a rating with a whitespace-only review is rejected", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    await saveReview(user, 4, "   ");
    expect(screen.getByRole("alert")).toHaveTextContent("Write a review");
    expect(storedLibrary().reviewsById).toEqual({});
  });

  test("review text without a rating is rejected", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    await user.type(
      screen.getByRole("textbox", { name: "Review" }),
      "Loved the ending.",
    );
    await user.click(screen.getByRole("button", { name: "Save review" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a rating");
    expect(storedLibrary().reviewsById).toEqual({});
  });

  test("saving trims the text, displays the review, and confirms browser-only storage", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    await saveReview(user, 5, "  A fun parody.  ");
    expect(
      screen.getByRole("heading", { name: "Saved review" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your rating: 5/5")).toBeInTheDocument();
    expect(
      screen.getByText("A fun parody.", { selector: "p" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Review saved in this browser.",
    );
    expect(screen.getByText(/not posted publicly/)).toBeInTheDocument();
    expect(storedLibrary()).toEqual({
      savedIds: [],
      reviewsById: {
        "no-weigh-home": { rating: 5, text: "A fun parody." },
      },
    });
    await user.type(
      screen.getByRole("textbox", { name: "Review" }),
      " New thought.",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(storedLibrary().reviewsById["no-weigh-home"].text).toBe(
      "A fun parody.",
    );
  });

  test("the input enforces 300 characters and the boundary saves", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    const input = screen.getByRole("textbox", { name: "Review" });
    expect(input).toHaveAttribute("maxlength", "300");
    await saveReview(user, 1, "a".repeat(301));
    expect(input).toHaveValue("a".repeat(300));
    expect(screen.getByText("300 / 300 characters")).toBeInTheDocument();
    expect(storedLibrary().reviewsById["no-weigh-home"].text).toHaveLength(300);
  });

  test("validation also rejects an oversized value if native maxlength is bypassed", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Rating" }),
      "3",
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Review" }), {
      target: { value: "a".repeat(301) },
    });
    await user.click(screen.getByRole("button", { name: "Save review" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "300 characters or fewer",
    );
    expect(storedLibrary().reviewsById).toEqual({});
  });

  test("editing a restored review replaces it without changing My List or another review", async () => {
    const user = userEvent.setup();
    const other = { rating: 2, text: "A lot of bread." };
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({
        savedIds: ["breadfather"],
        reviewsById: {
          "no-weigh-home": { rating: 3, text: "First thought." },
          breadfather: other,
        },
      }),
    );
    renderApp();
    await readyForm();
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveValue("3");
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(
      "First thought.",
    );
    await saveReview(user, 4, "Changed my mind.");
    expect(storedLibrary()).toEqual({
      savedIds: ["breadfather"],
      reviewsById: {
        "no-weigh-home": { rating: 4, text: "Changed my mind." },
        breadfather: other,
      },
    });
    expect(
      screen.queryByText("First thought.", { selector: "p" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 1",
    );
  });

  test("reviews stay separate across routes and cards display the correct personal rating", async () => {
    const user = userEvent.setup();
    renderApp();
    await readyForm();
    await saveReview(user, 5, "Great gym jokes.");
    await user.click(screen.getByRole("link", { name: /back to browse/i }));
    const firstCard = screen
      .getByRole("heading", { name: "No Weigh Home", level: 2 })
      .closest("article");
    expect(within(firstCard).getByText("Your rating: 5/5")).toBeInTheDocument();
    const otherCard = screen
      .getByRole("heading", { name: "The Breadfather", level: 2 })
      .closest("article");
    expect(
      within(otherCard).queryByText(/Your rating/),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: "More info about The Breadfather" }),
    );
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveValue("");
    await saveReview(user, 2, "Too much toast.");
    await user.click(screen.getByRole("link", { name: /back to browse/i }));
    await user.click(
      screen.getByRole("link", { name: "More info about No Weigh Home" }),
    );
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(
      "Great gym jokes.",
    );
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveValue("5");
    expect(storedLibrary().reviewsById.breadfather).toEqual({
      rating: 2,
      text: "Too much toast.",
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("changing the slug directly resets unsaved input and loads the next movie's review", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({
        savedIds: [],
        reviewsById: {
          breadfather: { rating: 2, text: "Saved bread review." },
        },
      }),
    );
    render(
      <MemoryRouter initialEntries={["/movies/no-weigh-home"]}>
        <Link to="/movies/breadfather">Switch movie</Link>
        <App />
      </MemoryRouter>,
    );
    await readyForm();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Rating" }),
      "5",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Review" }),
      "Unsaved draft.",
    );
    await user.click(screen.getByRole("link", { name: "Switch movie" }));
    expect(
      screen.getByRole("heading", { name: "The Breadfather", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(
      "Saved bread review.",
    );
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveValue("2");
    expect(storedLibrary().reviewsById["no-weigh-home"]).toBeUndefined();
  });

  test("reviews and saved titles persist after remounting and removal preserves the review", async () => {
    const user = userEvent.setup();
    const first = renderApp();
    await readyForm();
    await user.click(
      screen.getByRole("button", { name: "Add No Weigh Home to My List" }),
    );
    await saveReview(user, 4, "Worth another look.");
    first.unmount();

    const second = renderApp("/my-list");
    expect(await screen.findByText("Your rating: 4/5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 1",
    );
    await user.click(
      screen.getByRole("button", { name: "Remove No Weigh Home from My List" }),
    );
    expect(storedLibrary().savedIds).toEqual([]);
    expect(storedLibrary().reviewsById["no-weigh-home"].text).toBe(
      "Worth another look.",
    );
    second.unmount();

    renderApp();
    await readyForm();
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(
      "Worth another look.",
    );
    expect(screen.getByRole("combobox", { name: "Rating" })).toHaveValue("4");
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 0",
    );
    await user.click(
      screen.getByRole("button", { name: "Add No Weigh Home to My List" }),
    );
    expect(storedLibrary().reviewsById["no-weigh-home"].rating).toBe(4);
  });

  test("old saved-list data upgrades without losing saved titles", async () => {
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({ savedIds: ["breadfather"] }),
    );
    renderApp();
    await readyForm();
    await waitFor(() =>
      expect(storedLibrary()).toEqual({
        savedIds: ["breadfather"],
        reviewsById: {},
      }),
    );
  });

  test.each([null, [], "bad"])(
    "a damaged reviews container preserves saved titles: %j",
    async (reviewsById) => {
      localStorage.setItem(
        LIBRARY_STORAGE_KEY,
        JSON.stringify({ savedIds: ["breadfather"], reviewsById }),
      );
      renderApp();
      await readyForm();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "personal reviews could not be read",
      );
      await waitFor(() =>
        expect(storedLibrary()).toEqual({
          savedIds: ["breadfather"],
          reviewsById: {},
        }),
      );
    },
  );

  test("malformed reviews are dropped individually without losing valid reviews or titles", async () => {
    const review = { rating: 4, text: "  Keep this review.  " };
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({
        savedIds: ["breadfather"],
        reviewsById: {
          "no-weigh-home": review,
          breadfather: { rating: 6, text: "Invalid rating." },
          "hallway-nine": { rating: 3, text: " " },
          "fatman-begins": { rating: 2, text: "x".repeat(301) },
          "missing-title": { rating: 2, text: "Old title." },
          "../bad": { rating: 1, text: "Bad slug." },
        },
      }),
    );
    renderApp();
    await readyForm();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Only valid reviews were restored",
    );
    expect(storedLibrary()).toEqual({
      savedIds: ["breadfather"],
      reviewsById: {
        "no-weigh-home": { rating: 4, text: "Keep this review." },
      },
    });
  });

  test("a damaged saved list does not erase a valid review", async () => {
    localStorage.setItem(
      LIBRARY_STORAGE_KEY,
      JSON.stringify({
        savedIds: "bad",
        reviewsById: {
          "no-weigh-home": { rating: 3, text: "Still here." },
        },
      }),
    );
    renderApp();
    await readyForm();
    expect(screen.getByText("Your rating: 3/5")).toBeInTheDocument();
    expect(storedLibrary().reviewsById["no-weigh-home"].text).toBe(
      "Still here.",
    );
    expect(storedLibrary().savedIds).toEqual([]);
  });

  test("blocked storage still allows a visit-only review and cross-page rating", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    renderApp();
    await readyForm();
    await saveReview(user, 4, "Available for this visit.");
    expect(screen.getByRole("alert")).toHaveTextContent("only for this visit");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Review saved for this visit.",
    );
    await user.click(screen.getByRole("link", { name: /back to browse/i }));
    expect(screen.getByText("Your rating: 4/5")).toBeInTheDocument();
  });

  test("failed writes keep the restored library and allow in-memory review edits", async () => {
    const user = userEvent.setup();
    const stored = JSON.stringify({
      savedIds: ["breadfather"],
      reviewsById: {
        "no-weigh-home": { rating: 2, text: "Old review." },
      },
    });
    localStorage.setItem(LIBRARY_STORAGE_KEY, stored);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    renderApp();
    await readyForm();
    await saveReview(user, 5, "New review for this visit.");
    expect(screen.getByText("Your rating: 5/5")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("for this visit");
    expect(screen.getByRole("link", { name: /^My List/ })).toHaveTextContent(
      "My List 1",
    );
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);
  });

  test("catalog loading and failure protect stored reviews until a successful Retry", async () => {
    const user = userEvent.setup();
    const stored = JSON.stringify({
      savedIds: ["breadfather"],
      reviewsById: {
        "no-weigh-home": { rating: 4, text: "Keep while offline." },
      },
    });
    localStorage.setItem(LIBRARY_STORAGE_KEY, stored);
    let rejectRequest;
    fetch.mockImplementationOnce(
      () =>
        new Promise((resolve, reject) => {
          rejectRequest = reject;
        }),
    );
    renderApp();
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);
    await act(async () => rejectRequest(new TypeError("Offline")));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(localStorage.getItem(LIBRARY_STORAGE_KEY)).toBe(stored);
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await readyForm();
    expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(
      "Keep while offline.",
    );
    expect(storedLibrary().savedIds).toEqual(["breadfather"]);
  });
});
