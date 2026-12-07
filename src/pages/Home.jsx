import { Link } from "react-router-dom";
import useLibrary from "../hooks/useLibrary";
import useDemoSession from "../hooks/useDemoSession";
import MovieRow from "../components/MovieRow";
import StatusMessage from "../components/StatusMessage";
import SaveButton from "../components/SaveButton";
import Welcome from "../components/Welcome";
import Icon from "../components/Icon";

export default function Home() {
  const { movies, savedIds, isLoading, error, retry } = useLibrary();
  const { profile } = useDemoSession();
  const featured = movies.find((movie) => movie.slug === "no-weigh-home");
  const savedMovies = movies.filter((movie) => savedIds.includes(movie.slug));
  return (
    <div className={profile ? "streaming-home" : "welcome-home"}>
      {profile ? (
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
      ) : (
        <Welcome />
      )}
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
              title={profile ? "Your next bad decision" : "Only on NOTFLIX"}
              movies={movies.slice(0, 10)}
              numbered
            />
            {profile && savedMovies.length > 0 && (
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
            {profile && (
              <MovieRow
                title="A little more action"
                movies={movies.filter((movie) => movie.genre === "Action")}
              />
            )}
            {profile && (
              <MovieRow
                title="One more episode"
                movies={movies.filter((movie) => movie.type === "Show")}
                browseTo="/browse?type=show"
              />
            )}
            {!profile && featured && (
              <section className="welcome-promo">
                <div>
                  <p className="eyebrow">
                    Your list. Your ratings. Your bad taste.
                  </p>
                  <h2>
                    Make movie night
                    <br />
                    your own.
                  </h2>
                  <p>
                    Find your next favorite, save it for later, and leave a
                    personal review. All right here in your browser.
                  </p>
                  <SaveButton movie={featured} />
                </div>
                <img
                  src={`${import.meta.env.BASE_URL}${featured.banner}`}
                  alt="No Weigh Home featured scene"
                  loading="lazy"
                />
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
