import { Link, useParams } from "react-router-dom";
import PageIntro from "../components/PageIntro";
import StatusMessage from "../components/StatusMessage";
import useLibrary from "../hooks/useLibrary";
import SaveButton from "../components/SaveButton";
import ReviewForm from "../components/ReviewForm";

export default function MovieDetails() {
  // DEMO: Read the slug from the URL and find that movie in the catalog.
  const { slug } = useParams();
  const { movies, isLoading, error, retry } = useLibrary();
  const movie = movies.find((item) => item.slug === slug);

  return (
    <article className="details-page">
      <Link className="back-link" to="/browse">
        ← Back to Browse
      </Link>
      {isLoading ? (
        <StatusMessage>Loading movie details…</StatusMessage>
      ) : error ? (
        <StatusMessage isError onRetry={retry}>
          {error}
        </StatusMessage>
      ) : !movie ? (
        <PageIntro label="Wrong screen" title="Movie not found">
          <p>This title is not in the collection.</p>
        </PageIntro>
      ) : (
        <>
          <div className="detail-feature">
            <img
              className="detail-banner"
              src={`${import.meta.env.BASE_URL}${movie.banner}`}
              alt={movie.alt || `${movie.title} scene`}
              width="1600"
              height="900"
              fetchPriority="high"
            />
            <div className="detail-copy">
              <p className="eyebrow">A NOTFLIX original</p>
              <h1>{movie.title}</h1>
              <dl className="detail-facts">
                <div>
                  <dt>Year</dt>
                  <dd>{movie.year}</dd>
                </div>
                <div>
                  <dt>Genre</dt>
                  <dd>{movie.genre}</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>{movie.type}</dd>
                </div>
              </dl>
              <SaveButton movie={movie} />
            </div>
          </div>
          <div className="detail-body">
            <div className="detail-synopsis">
              <p className="eyebrow">The story</p>
              <p className="detail-description">{movie.description}</p>
              <p className="detail-demo-note">
                A fictional NOTFLIX original. This demo is a movie catalog, not
                a streaming service.
              </p>
            </div>
            <ReviewForm key={movie.slug} movie={movie} />
          </div>
        </>
      )}
    </article>
  );
}
