import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import movies from "../../public/data/movies.json";
import App from "../App";

function renderBrowse(route = "/browse") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => movies }),
  );
});

afterEach(() => vi.unstubAllGlobals());

describe("catalog search and filters", () => {
  test("search is controlled, ignores case/outer spaces, and does not refetch", async () => {
    const user = userEvent.setup();
    renderBrowse();
    const input = await screen.findByRole("searchbox", {
      name: "Search titles",
    });

    await user.type(input, "  BREAD  ");

    expect(input).toHaveValue("  BREAD  ");
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(
      screen.getByRole("heading", { name: "The Breadfather" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Breaking Bread" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "No Weigh Home" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("2 of 28 titles")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  // DEMO: A word found only outside the title should return zero movie cards.
  test.each(["bat", "thermostat", "Action"])(
    "does not match %s when it appears only outside a title",
    async (query) => {
      const user = userEvent.setup();
      renderBrowse();

      await user.type(await screen.findByRole("searchbox"), query);

      expect(screen.queryAllByRole("article")).toHaveLength(0);
      expect(screen.getByRole("status")).toHaveTextContent("No titles match");
      expect(screen.getByText("0 of 28 titles")).toBeInTheDocument();
    },
  );

  test("still finds a partial title match", async () => {
    const user = userEvent.setup();
    renderBrowse();

    await user.type(await screen.findByRole("searchbox"), "fatm");

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Fatman Begins" }),
    ).toBeInTheDocument();
  });

  test("filters the catalog by genre", async () => {
    const user = userEvent.setup();
    renderBrowse();

    await user.selectOptions(
      await screen.findByRole("combobox", { name: "Genre" }),
      "Animation",
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Down" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Outside In" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "No Weigh Home" }),
    ).not.toBeInTheDocument();
  });

  test("switches between shows and movies using the type control", async () => {
    const user = userEvent.setup();
    renderBrowse();
    const type = await screen.findByRole("combobox", { name: "Type" });

    await user.selectOptions(type, "show");
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(
      screen.getByRole("heading", { name: "Hallway 9" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "No Weigh Home" }),
    ).not.toBeInTheDocument();

    await user.selectOptions(type, "movie");
    expect(screen.getAllByRole("article")).toHaveLength(24);
    expect(
      screen.getByRole("heading", { name: "No Weigh Home" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Hallway 9" }),
    ).not.toBeInTheDocument();
  });

  test("combines search, genre, and type instead of replacing one filter", async () => {
    const user = userEvent.setup();
    renderBrowse();

    await user.type(await screen.findByRole("searchbox"), "bread");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Genre" }),
      "Comedy",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Type" }),
      "show",
    );

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Breaking Bread" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "The Breadfather" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("1 of 28 titles")).toBeInTheDocument();
  });

  test("shows a useful no-results message and recovers when the query changes", async () => {
    const user = userEvent.setup();
    renderBrowse();
    const input = await screen.findByRole("searchbox");

    await user.type(input, "zzzz-no-such-title");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "No titles match your search and filters",
    );
    expect(screen.getByText("0 of 28 titles")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "The WiFi Is Down");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "The WiFi Is Down" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  test("Clear filters resets all three controls and restores the original collection", async () => {
    const user = userEvent.setup();
    renderBrowse();
    const input = await screen.findByRole("searchbox");
    const clear = screen.getByRole("button", { name: "Clear filters" });
    expect(clear).toBeDisabled();

    await user.type(input, "bread");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Genre" }),
      "Comedy",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Type" }),
      "show",
    );
    await user.click(clear);

    expect(input).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Genre" })).toHaveValue("all");
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveValue("all");
    expect(screen.getAllByRole("article")).toHaveLength(28);
    expect(screen.getByText("28 original titles")).toBeInTheDocument();
    expect(clear).toBeDisabled();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("a direct type query in the address selects and filters shows", async () => {
    renderBrowse("/browse?type=show");

    expect(await screen.findByRole("combobox", { name: "Type" })).toHaveValue(
      "show",
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(
      screen.getByRole("heading", { name: "Breaking Bread" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "No Weigh Home" }),
    ).not.toBeInTheDocument();
  });

  test("an unsupported type query safely shows the full collection", async () => {
    renderBrowse("/browse?type=not-a-real-type");

    expect(await screen.findByRole("combobox", { name: "Type" })).toHaveValue(
      "all",
    );
    expect(screen.getAllByRole("article")).toHaveLength(28);
  });
});
