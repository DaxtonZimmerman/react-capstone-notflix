import { isValidSlug } from "./libraryReducer";
import { isValidReview } from "./reviewValidation";

export const LIBRARY_STORAGE_KEY = "notflix-capstone-library-v1";
export const STORAGE_UNAVAILABLE =
  "Browser storage is unavailable. Changes to My List and reviews will last only for this visit.";

export function readLibrary() {
  let stored;
  try {
    stored = localStorage.getItem(LIBRARY_STORAGE_KEY);
  } catch {
    return { savedIds: [], reviewsById: {}, warning: STORAGE_UNAVAILABLE };
  }

  if (stored === null) return { savedIds: [], reviewsById: {}, warning: "" };

  try {
    const data = JSON.parse(stored);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid library");
    }
    const warnings = [];
    const hasList = Array.isArray(data.savedIds);
    const savedIds = hasList
      ? [...new Set(data.savedIds.filter(isValidSlug))]
      : [];
    if (!hasList) {
      warnings.push(
        "Your saved list could not be read. Starting with an empty list.",
      );
    } else if (data.savedIds.some((slug) => !isValidSlug(slug))) {
      warnings.push(
        "Some saved list data was invalid. Only usable titles were restored.",
      );
    }

    const reviews = data.reviewsById;
    const hasReviews =
      reviews !== null &&
      typeof reviews === "object" &&
      !Array.isArray(reviews);
    const entries = hasReviews ? Object.entries(reviews) : [];
    const validEntries = entries.filter(
      ([slug, review]) => isValidSlug(slug) && isValidReview(review),
    );
    if (
      (reviews !== undefined && !hasReviews) ||
      validEntries.length !== entries.length
    ) {
      warnings.push(
        "Some personal reviews could not be read. Only valid reviews were restored.",
      );
    }
    return {
      savedIds,
      reviewsById: Object.fromEntries(
        validEntries.map(([slug, review]) => [
          slug,
          {
            rating: review.rating,
            text: review.text.trim(),
          },
        ]),
      ),
      warning: warnings.join(" "),
    };
  } catch {
    return {
      savedIds: [],
      reviewsById: {},
      warning:
        "Your saved list could not be read. Starting with an empty list and no personal reviews.",
    };
  }
}
