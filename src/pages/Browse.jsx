import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageIntro from "../components/PageIntro";
import MovieGrid from "../components/MovieGrid";
import StatusMessage from "../components/StatusMessage";
import SearchBar from "../components/SearchBar";
import CatalogFilters from "../components/CatalogFilters";
import useLibrary from "../hooks/useLibrary";

export default function Browse() {
  const { movies, isLoading, error, retry } = useLibrary();
  // DEMO: The search text and genre choice belong to this page.
  const [searchText, setSearchText] = useState("");
  const [genre, setGenre] = useState("all");
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedType = searchParams.get("type");
  const type = ["movie", "show"].includes(requestedType)
    ? requestedType
    : "all";
  const query = searchText.trim().toLowerCase();
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
  const hasFilters = searchText !== "" || genre !== "all" || type !== "all";

  // DEMO: Calculate results from the catalog and filters. Search matches titles only.
  const visibleMovies = movies.filter((movie) => {
    return (
      movie.title.toLowerCase().includes(query) &&
      (genre === "all" || movie.genre === genre) &&
      (type === "all" || movie.type.toLowerCase() === type)
    );
  });

  function changeType(nextType) {
    setSearchParams(nextType === "all" ? {} : { type: nextType }, {
      replace: true,
    });
  }

  function clearFilters() {
    setSearchText("");
    setGenre("all");
    changeType("all");
  }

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
            <div className="catalog-controls">
              <SearchBar value={searchText} onChange={setSearchText} />
              <CatalogFilters
                genres={genres}
                genre={genre}
                type={type}
                onGenreChange={setGenre}
                onTypeChange={changeType}
              />
              <button
                className="button button-secondary clear-filters"
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters}
              >
                Clear filters
              </button>
            </div>
            <p
              id="catalog-results-count"
              className="catalog-count"
              aria-live="polite"
              aria-atomic="true"
            >
              {hasFilters
                ? `${visibleMovies.length} of ${movies.length} titles`
                : `${movies.length} original ${movies.length === 1 ? "title" : "titles"}`}
            </p>
            {visibleMovies.length > 0 ? (
              <MovieGrid movies={visibleMovies} />
            ) : (
              <StatusMessage>
                No titles match your search and filters. Try another search or
                clear the filters.
              </StatusMessage>
            )}
          </>
        )}
      </section>
    </div>
  );
}
