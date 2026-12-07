import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import movies from "../../public/data/movies.json";
import App from "../App";

function catalogResponse(data = movies) {
  return { ok: true, json: async () => data };
}

function renderDetails(slug = "no-weigh-home") {
  return render(
    <MemoryRouter initialEntries={[`/movies/${slug}`]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(catalogResponse()));
});

afterEach(() => vi.unstubAllGlobals());

describe("movie details", () => {
  test.each(["fatman-begins", "hallway-nine"])(
    "shows matching content and artwork for %s",
    async (slug) => {
      const movie = movies.find((item) => item.slug === slug);
      renderDetails(slug);

      expect(
        await screen.findByRole("heading", { name: movie.title, level: 1 }),
      ).toBeInTheDocument();
      expect(screen.getByText(movie.description)).toBeInTheDocument();
      expect(screen.getByText(String(movie.year))).toBeInTheDocument();
      expect(
        screen.getByText(movie.genre, { exact: true }),
      ).toBeInTheDocument();
      expect(screen.getByText(movie.type, { exact: true })).toBeInTheDocument();
      expect(screen.getByRole("img")).toHaveAttribute(
        "src",
        `/${movie.banner}`,
      );
      expect(screen.getByRole("img")).toHaveAttribute("alt", movie.alt);
    },
  );

  test("waits for the catalog before deciding whether a title exists", async () => {
    let finishRequest;
    fetch.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishRequest = resolve;
        }),
    );
    renderDetails();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading movie details",
    );
    expect(
      screen.queryByRole("heading", { name: "Movie not found" }),
    ).not.toBeInTheDocument();
    await act(async () => finishRequest(catalogResponse()));

    expect(
      await screen.findByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  test("an unknown movie has a useful missing-title message and Browse link", async () => {
    renderDetails("not-a-real-movie");

    expect(
      await screen.findByRole("heading", { name: "Movie not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("This title is not in the collection."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to browse/i }),
    ).toHaveAttribute("href", "/browse");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  test("shows a network error and loads the selected movie after Retry", async () => {
    const user = userEvent.setup();
    fetch.mockRejectedValueOnce(new TypeError("Offline"));
    renderDetails();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(
      screen.queryByRole("heading", { name: "Movie not found" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByRole("heading", { name: "No Weigh Home", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("an HTTP failure is a load error rather than a missing movie", async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500 });
    renderDetails();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Movie not found" }),
    ).not.toBeInTheDocument();
  });

  test("Back to Browse returns to the working catalog", async () => {
    const user = userEvent.setup();
    renderDetails("breadfather");
    await screen.findByRole("heading", { name: "The Breadfather", level: 1 });

    await user.click(screen.getByRole("link", { name: /back to browse/i }));

    expect(await screen.findByText("28 original titles")).toBeInTheDocument();
    expect(
      screen.getByRole("searchbox", { name: "Search titles" }),
    ).toBeInTheDocument();
  });

  test("an empty catalog shows Movie not found without crashing", async () => {
    fetch.mockResolvedValueOnce(catalogResponse([]));
    renderDetails();

    expect(
      await screen.findByRole("heading", { name: "Movie not found" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("rejects missing banner data rather than rendering a broken banner path", async () => {
    fetch.mockResolvedValueOnce(
      catalogResponse([{ ...movies[0], banner: undefined }]),
    );
    renderDetails();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not load",
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
