import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import movies from "../../public/data/movies.json";
import App from "../App";
import useCatalog from "../hooks/useCatalog";

function catalogResponse(data = movies) {
  return { ok: true, json: async () => data };
}

function renderCatalog() {
  return render(
    <MemoryRouter initialEntries={["/browse"]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(catalogResponse()));
});

afterEach(() => vi.unstubAllGlobals());

describe("the original movie catalog", () => {
  test("shows loading until the catalog request finishes", async () => {
    let finishRequest;
    fetch.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishRequest = resolve;
        }),
    );
    renderCatalog();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading the collection",
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(
      screen.queryByText("No titles are available right now."),
    ).not.toBeInTheDocument();

    await act(async () => finishRequest(catalogResponse()));

    expect(await screen.findByText("28 original titles")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  test("renders all 28 titles with the original posters and metadata", async () => {
    renderCatalog();
    const cards = await screen.findAllByRole("article");

    expect(cards).toHaveLength(28);
    const firstCard = within(cards[0]);
    expect(
      firstCard.getByRole("heading", { name: "No Weigh Home" }),
    ).toBeInTheDocument();
    expect(firstCard.getByText("Action · Movie · 2026")).toBeInTheDocument();
    expect(
      firstCard.getByAltText("No Weigh Home parody poster"),
    ).toHaveAttribute("src", "/images/posters/no-weigh-home.jpg");
    expect(fetch).toHaveBeenCalledWith(
      "/data/movies.json",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  test("a poster card opens its matching dynamic route", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.click(
      await screen.findByRole("link", {
        name: "More info about The Breadfather",
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "The Breadfather", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        movies.find((movie) => movie.slug === "breadfather").description,
      ),
    ).toBeInTheDocument();
  });

  test("recovers from a failed request when Retry is clicked", async () => {
    const user = userEvent.setup();
    fetch.mockRejectedValueOnce(new TypeError("Network unavailable"));
    renderCatalog();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("28 original titles")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("shows a friendly error for an HTTP failure", async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 404 });
    renderCatalog();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  test("handles a response that cannot be parsed as JSON", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => {
        throw new SyntaxError("Bad JSON");
      },
    });
    renderCatalog();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
  });

  test.each([
    { name: "an object instead of a list", data: { movies } },
    { name: "an incomplete movie", data: [{ slug: "missing-fields" }] },
    { name: "duplicate movie IDs", data: [movies[0], movies[0]] },
  ])("rejects $name without crashing", async ({ data }) => {
    fetch.mockResolvedValueOnce(catalogResponse(data));
    renderCatalog();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  test("shows an empty state for a valid empty collection", async () => {
    fetch.mockResolvedValueOnce(catalogResponse([]));
    renderCatalog();

    expect(await screen.findByRole("status")).toHaveTextContent(
      "No titles are available right now.",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("keeps the title and details link usable if a poster fails", async () => {
    renderCatalog();
    const image = await screen.findByAltText("No Weigh Home parody poster");
    fireEvent.error(image);

    expect(
      screen.getByRole("img", { name: "No Weigh Home poster unavailable" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "More info about No Weigh Home" }),
    ).toHaveAttribute("href", "/movies/no-weigh-home");
  });

  test("aborts an unfinished request when the page unmounts", () => {
    fetch.mockImplementation(() => new Promise(() => {}));
    const { unmount } = renderHook(() => useCatalog());
    const signal = fetch.mock.calls[0][1].signal;

    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });
});
