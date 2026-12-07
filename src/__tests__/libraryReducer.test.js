import { describe, expect, test } from "vitest";
import libraryReducer from "../context/libraryReducer";

describe("the library reducer", () => {
  test("saving and editing reviews is immutable and preserves other reviews and My List", () => {
    const other = Object.freeze({ rating: 2, text: "Bread review." });
    const state = Object.freeze({
      savedIds: Object.freeze(["breadfather"]),
      reviewsById: Object.freeze({ breadfather: other }),
    });
    const next = libraryReducer(state, {
      type: "SAVE_REVIEW",
      slug: "no-weigh-home",
      review: { rating: 5, text: "  New review.  " },
    });
    expect(next).not.toBe(state);
    expect(state.reviewsById).toEqual({ breadfather: other });
    expect(next.savedIds).toBe(state.savedIds);
    expect(next.reviewsById).toEqual({
      breadfather: other,
      "no-weigh-home": { rating: 5, text: "New review." },
    });
    const edited = libraryReducer(next, {
      type: "SAVE_REVIEW",
      slug: "no-weigh-home",
      review: { rating: 3, text: "Edited." },
    });
    expect(Object.keys(edited.reviewsById)).toHaveLength(2);
    expect(edited.reviewsById.breadfather).toBe(other);
    expect(edited.reviewsById["no-weigh-home"]).toEqual({
      rating: 3,
      text: "Edited.",
    });
    expect(next.reviewsById["no-weigh-home"].rating).toBe(5);
    expect(
      libraryReducer(edited, { type: "REMOVE_FROM_LIST", slug: "breadfather" })
        .reviewsById,
    ).toBe(edited.reviewsById);
  });

  test.each([
    undefined,
    null,
    {},
    { rating: 0, text: "Review" },
    { rating: 6, text: "Review" },
    { rating: 2.5, text: "Review" },
    { rating: "3", text: "Review" },
    { rating: 3, text: " " },
    { rating: 3, text: "x".repeat(301) },
    { rating: 3, text: 100 },
  ])(
    "invalid review actions leave the entire library unchanged: %j",
    (review) => {
      const state = {
        savedIds: ["breadfather"],
        reviewsById: { breadfather: { rating: 2, text: "Keep me." } },
      };
      expect(
        libraryReducer(state, {
          type: "SAVE_REVIEW",
          slug: "no-weigh-home",
          review,
        }),
      ).toBe(state);
    },
  );

  test("a review with an invalid slug is ignored", () => {
    const state = { savedIds: [], reviewsById: {} };
    expect(
      libraryReducer(state, {
        type: "SAVE_REVIEW",
        slug: "../bad",
        review: { rating: 4, text: "Review." },
      }),
    ).toBe(state);
  });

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
