import { Link } from "react-router-dom";
import PageIntro from "../components/PageIntro";
import MovieGrid from "../components/MovieGrid";
import StatusMessage from "../components/StatusMessage";
import useLibrary from "../hooks/useLibrary";

export default function MyList() {
  const { movies, savedIds, isLoading, error, retry } = useLibrary();
  const savedMovies = movies.filter((movie) => savedIds.includes(movie.slug));

  return (
    <div className="browse-page">
      <PageIntro label="Saved for later" title="My List">
        <p>Your excellent bad taste.</p>
      </PageIntro>
      <section className="catalog-section" aria-label="Saved titles">
        {isLoading ? (
          <StatusMessage>Loading your saved titles…</StatusMessage>
        ) : error ? (
          <StatusMessage isError onRetry={retry}>
            {error}
          </StatusMessage>
        ) : savedMovies.length === 0 ? (
          <div className="empty-list">
            <h2>Your list is looking suspiciously responsible.</h2>
            <p>Add a title from Browse or its details to save it here.</p>
            <Link className="button button-primary" to="/browse">
              Browse titles
            </Link>
          </div>
        ) : (
          <>
            <p className="catalog-count" aria-live="polite">
              {savedMovies.length} saved{" "}
              {savedMovies.length === 1 ? "title" : "titles"}
            </p>
            <MovieGrid movies={savedMovies} />
          </>
        )}
      </section>
    </div>
  );
}
