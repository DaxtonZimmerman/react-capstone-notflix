import { useRef } from "react";
import { Link } from "react-router-dom";
import MovieCard from "./MovieCard";
import Icon from "./Icon";
export default function MovieRow({
  title,
  movies,
  browseTo = "/browse",
  numbered = false,
}) {
  const track = useRef(null);
  if (!movies.length) return null;
  function scroll(direction) {
    const el = track.current;
    el.scrollBy({
      left: el.clientWidth * 0.8 * direction,
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
        ? "auto"
        : "smooth",
    });
  }
  return (
    <section className="movie-row" aria-label={title}>
      <div className="row-heading">
        <h2>{title}</h2>
        <Link className="row-explore" to={browseTo}>
          Explore all <Icon name="right" />
        </Link>
        <div className="row-controls">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scroll(-1)}
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scroll(1)}
          >
            <Icon name="right" />
          </button>
        </div>
      </div>
      <div
        className={`movie-rail ${numbered ? "numbered-rail" : ""}`}
        ref={track}
        tabIndex={0}
        aria-label={`${title} titles`}
      >
        {movies.map((movie, index) => (
          <MovieCard
            key={movie.slug}
            movie={movie}
            rank={numbered ? index + 1 : undefined}
          />
        ))}
      </div>
    </section>
  );
}
