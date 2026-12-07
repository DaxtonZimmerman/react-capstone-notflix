import { useState } from "react";
import { Link } from "react-router-dom";
import SaveButton from "./SaveButton";
import useLibrary from "../hooks/useLibrary";

// DEMO: Home, Browse, and My List pass different movies to the same card.
export default function MovieCard({ movie, compact = false }) {
  const [posterFailed, setPosterFailed] = useState(false);
  const { reviewsById } = useLibrary();
  const review = reviewsById[movie.slug];
  const Title = compact ? "h3" : "h2";

  return (
    <article className={compact ? "movie-card compact-card" : "movie-card"}>
      <Link
        className="movie-link"
        to={`/movies/${movie.slug}`}
        aria-label={`More info about ${movie.title}`}
      >
        {!compact && (
          <span className="card-original" aria-hidden="true">
            N
          </span>
        )}
        {posterFailed ? (
          <div
            className="poster-placeholder"
            role="img"
            aria-label={`${movie.title} poster unavailable`}
          >
            <span>NOTFLIX</span>
            <strong>{movie.title}</strong>
          </div>
        ) : (
          <img
            className="movie-poster"
            src={`${import.meta.env.BASE_URL}${movie.poster}`}
            alt={`${movie.title} parody poster`}
            width="1024"
            height="1536"
            loading="lazy"
            onError={() => setPosterFailed(true)}
          />
        )}
        <Title>{movie.title}</Title>
        <p className="movie-meta">
          {movie.genre} · {movie.type} · {movie.year}
        </p>
      </Link>
      {review && (
        <p className="personal-rating">Your rating: {review.rating}/5</p>
      )}
      <SaveButton movie={movie} compact={compact} />
    </article>
  );
}
