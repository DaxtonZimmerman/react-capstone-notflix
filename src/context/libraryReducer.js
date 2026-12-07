import { isValidReview } from "./reviewValidation";

export function isValidSlug(slug) {
  return typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export default function libraryReducer(state, action) {
  switch (action.type) {
    // DEMO: Skip duplicate slugs and return a new list when adding a movie.
    case "ADD_TO_LIST":
      if (!isValidSlug(action.slug) || state.savedIds.includes(action.slug)) {
        return state;
      }
      return { ...state, savedIds: [...state.savedIds, action.slug] };
    case "REMOVE_FROM_LIST":
      return {
        ...state,
        savedIds: state.savedIds.filter((slug) => slug !== action.slug),
      };
    // DEMO: Update one movie's review while keeping the rest of the library.
    case "SAVE_REVIEW":
      if (!isValidSlug(action.slug) || !isValidReview(action.review)) {
        return state;
      }
      return {
        ...state,
        reviewsById: {
          ...state.reviewsById,
          [action.slug]: {
            rating: action.review.rating,
            text: action.review.text.trim(),
          },
        },
      };
    default:
      return state;
  }
}
