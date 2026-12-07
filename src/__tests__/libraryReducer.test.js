import { describe, expect, test } from "vitest";
import libraryReducer from "../context/libraryReducer";

describe("the library reducer", () => {
  test("adds a title without changing the previous state", () => {
    const state = Object.freeze({ savedIds: Object.freeze(["breadfather"]) });

    const next = libraryReducer(state, {
      type: "ADD_TO_LIST",
      slug: "no-weigh-home",
    });

    expect(next.savedIds).toEqual(["breadfather", "no-weigh-home"]);
    expect(state.savedIds).toEqual(["breadfather"]);
    expect(next).not.toBe(state);
  });

  test("removes only the requested title without mutating the previous state", () => {
    const state = Object.freeze({
      savedIds: Object.freeze(["breadfather", "no-weigh-home"]),
    });

    const next = libraryReducer(state, {
      type: "REMOVE_FROM_LIST",
      slug: "breadfather",
    });

    expect(next.savedIds).toEqual(["no-weigh-home"]);
    expect(state.savedIds).toEqual(["breadfather", "no-weigh-home"]);
  });

  test("adding the same title again does not create a duplicate", () => {
    const state = { savedIds: ["breadfather"] };

    const next = libraryReducer(state, {
      type: "ADD_TO_LIST",
      slug: "breadfather",
    });

    expect(next).toBe(state);
    expect(next.savedIds).toEqual(["breadfather"]);
  });

  test.each([undefined, null, 42, "", "bad slug", "../bad"])(
    "ignores an invalid title ID: %s",
    (slug) => {
      const state = { savedIds: [] };
      expect(libraryReducer(state, { type: "ADD_TO_LIST", slug })).toBe(state);
    },
  );

  test("removing a missing title and an unknown action keep existing data", () => {
    const state = { savedIds: ["breadfather"] };
    expect(
      libraryReducer(state, { type: "REMOVE_FROM_LIST", slug: "missing" }),
    ).toEqual(state);
    expect(libraryReducer(state, { type: "UNKNOWN" })).toBe(state);
  });
});
