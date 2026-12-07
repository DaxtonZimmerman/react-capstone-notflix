export function isValidSlug(slug) {
  return typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export default function libraryReducer(state, action) {
  switch (action.type) {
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
    default:
      return state;
  }
}
