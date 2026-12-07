import useLibrary from "../hooks/useLibrary";

export default function SaveButton({ movie }) {
  const { savedIds, dispatch } = useLibrary();
  const isSaved = savedIds.includes(movie.slug);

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
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Remove ${movie.title} from My List`
          : `Add ${movie.title} to My List`
      }
    >
      {isSaved ? "✓ Saved" : "+ My List"}
    </button>
  );
}
