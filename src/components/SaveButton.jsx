import useLibrary from "../hooks/useLibrary";

export default function SaveButton({ movie, compact = false }) {
  const { savedIds, dispatch } = useLibrary();
  const isSaved = savedIds.includes(movie.slug);

  // DEMO: Send the action and movie slug to the shared library reducer.
  function toggleSaved() {
    dispatch({
      type: isSaved ? "REMOVE_FROM_LIST" : "ADD_TO_LIST",
      slug: movie.slug,
    });
  }

  return (
    <button
      className="button button-secondary save-button"
      type="button"
      onClick={toggleSaved}
      title={
        compact
          ? isSaved
            ? "Remove from My List"
            : "Add to My List"
          : undefined
      }
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Remove ${movie.title} from My List`
          : `Add ${movie.title} to My List`
      }
    >
      {isSaved ? (compact ? "✓" : "✓ Saved") : compact ? "+" : "+ My List"}
    </button>
  );
}
