import { useEffect, useState } from "react";

function isValidCatalog(data) {
  if (!Array.isArray(data)) return false;

  const requiredText = [
    "slug",
    "title",
    "genre",
    "type",
    "description",
    "poster",
    "banner",
  ];
  const validMovies = data.every(
    (movie) =>
      movie !== null &&
      typeof movie === "object" &&
      requiredText.every(
        (field) =>
          typeof movie[field] === "string" && movie[field].trim() !== "",
      ) &&
      /^[a-z0-9-]+$/.test(movie.slug) &&
      Number.isInteger(movie.year),
  );

  return (
    validMovies && new Set(data.map((movie) => movie.slug)).size === data.length
  );
}

export default function useCatalog() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // DEMO: Fetch the catalog on mount and whenever Retry changes attempt.
  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/movies.json`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error("Catalog request failed.");

        const data = await response.json();
        if (!isValidCatalog(data)) throw new Error("Catalog data is invalid.");

        if (!controller.signal.aborted) setMovies(data);
      } catch {
        if (!controller.signal.aborted) {
          setMovies([]);
          setError("The movie collection could not load. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadCatalog();

    // DEMO: Cancel this request when the effect ends.
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setAttempt((current) => current + 1);
  }

  return { movies, isLoading, error, retry };
}
