import { isValidSlug } from "./libraryReducer";

export const LIBRARY_STORAGE_KEY = "notflix-capstone-library-v1";
export const STORAGE_UNAVAILABLE =
  "Browser storage is unavailable. Changes to My List will last only for this visit.";

export function readLibrary() {
  let stored;
  try {
    stored = localStorage.getItem(LIBRARY_STORAGE_KEY);
  } catch {
    return { savedIds: [], warning: STORAGE_UNAVAILABLE };
  }

  if (stored === null) return { savedIds: [], warning: "" };

  try {
    const data = JSON.parse(stored);
    if (!data || !Array.isArray(data.savedIds)) throw new Error("Invalid list");
    const savedIds = [...new Set(data.savedIds.filter(isValidSlug))];
    const hasInvalidIds = data.savedIds.some((slug) => !isValidSlug(slug));
    return {
      savedIds,
      warning: hasInvalidIds
        ? "Some saved list data was invalid. Only usable titles were restored."
        : "",
    };
  } catch {
    return {
      savedIds: [],
      warning:
        "Your saved list could not be read. Starting with an empty list.",
    };
  }
}
