import { Link, Navigate, useMatch } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import MovieRow from "../components/MovieRow";
import StatusMessage from "../components/StatusMessage";
import DemoAccess from "../components/DemoAccess";
import Icon from "../components/Icon";

export default function Home() {
  const { movies, savedIds, isLoading, error, retry } = useLibrary();
  const { profile } = useDemoSession();
  const isSignIn = useMatch("/sign-in");
  const savedMovies = movies.filter((movie) => savedIds.includes(movie.slug));
  if (isSignIn) return <DemoAccess />;
  if (!profile) return <Navigate to="/sign-in" replace />;

  return (
    <div className="streaming-home">
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}images/banners/no-weigh-home.jpg`}
          alt="An unprepared rooftop hero with a pizza and a questionable escape plan"
          fetchPriority="high"
        />
        <div className="hero-content">
          <p className="original-label">
            <span>N</span> A NOTFLIX ORIGINAL
          </p>
          <h1 id="hero-title">
            <span>No Weigh</span> <span>Home</span>
          </h1>
          <p className="hero-featured">
            <span className="feature-number">01</span> Your movie night starts
            here.
          </p>
          <p className="hero-description">
            He saved the last slice. Now he has to save himself. One extremely
            unprepared hero swings into a multiverse of delivery fees.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/browse">
              Browse titles <Icon name="arrow" />
            </Link>
            <Link
              className="button button-secondary"
              to="/movies/no-weigh-home"
            >
              <Icon name="info" /> More info
            </Link>
          </div>
          <p className="hero-note">
            Welcome back, {profile.name}. Your excellent bad taste awaits.
          </p>
        </div>
        <span className="hero-corner">FICTIONAL ORIGINAL · 2026</span>
      </section>
      <div className="home-collection">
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
            <MovieRow
              title="Your next bad decision"
              movies={movies.slice(0, 10)}
              numbered
            />
            {savedMovies.length > 0 && (
              <MovieRow
                title="My List"
                movies={savedMovies}
                browseTo="/my-list"
              />
            )}
            <MovieRow
              title="Comedy. Questionable choices."
              movies={movies.filter((movie) => movie.genre === "Comedy")}
            />
            <MovieRow
              title="A little more action"
              movies={movies.filter((movie) => movie.genre === "Action")}
            />
            <MovieRow
              title="One more episode"
              movies={movies.filter((movie) => movie.type === "Show")}
              browseTo="/browse?type=show"
            />
          </>
        )}
      </div>
    </div>
  );
}
