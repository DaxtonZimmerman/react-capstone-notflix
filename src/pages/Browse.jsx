import PageIntro from "../components/PageIntro";
import MovieGrid from "../components/MovieGrid";
import StatusMessage from "../components/StatusMessage";
import useCatalog from "../hooks/useCatalog";

export default function Browse() {
  const { movies, isLoading, error, retry } = useCatalog();

  return (
    <div className="browse-page">
      <PageIntro label="Your next bad decision" title="Browse titles">
        <p>Seriously unserious cinema.</p>
      </PageIntro>
      <section className="catalog-section" aria-label="Movie catalog">
        {isLoading ? (
          <StatusMessage>Loading the collection…</StatusMessage>
        ) : error ? (
          <StatusMessage isError onRetry={retry}>
            {error}
          </StatusMessage>
        ) : movies.length === 0 ? (
          <StatusMessage>No titles are available right now.</StatusMessage>
        ) : (
          <>
            <p className="catalog-count">
              {movies.length} original{" "}
              {movies.length === 1 ? "title" : "titles"}
            </p>
            <MovieGrid movies={movies} />
          </>
        )}
      </section>
    </div>
  );
}
