import { useState } from "react";
import { Link } from "react-router-dom";
import SaveButton from "./SaveButton";

export default function MovieCard({ movie }) {
  const [posterFailed, setPosterFailed] = useState(false);

  return (
    <article className="movie-card">
      <Link
        className="movie-link"
        to={`/movies/${movie.slug}`}
        aria-label={`More info about ${movie.title}`}
      >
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
        <h2>{movie.title}</h2>
        <p className="movie-meta">
          {movie.genre} · {movie.type} · {movie.year}
        </p>
      </Link>
      <SaveButton movie={movie} />
    </article>
  );
}
