import { useState } from "react";
import useLibrary from "../hooks/useLibrary";
import { getReviewErrors, REVIEW_LIMIT } from "../context/reviewValidation";

export default function ReviewForm({ movie }) {
  const { reviewsById, dispatch, storageWarning } = useLibrary();
  const savedReview = reviewsById[movie.slug];
  // DEMO: Keep rating and text drafts local until a valid submission.
  const [rating, setRating] = useState(String(savedReview?.rating ?? ""));
  const [text, setText] = useState(savedReview?.text ?? "");
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = getReviewErrors(Number(rating), text);
    setErrors(nextErrors);
    setSaved(false);
    if (Object.keys(nextErrors).length > 0) return;

    // DEMO: Store the valid review under this movie’s slug.
    dispatch({
      type: "SAVE_REVIEW",
      slug: movie.slug,
      review: { rating: Number(rating), text },
    });
    setText(text.trim());
    setSaved(true);
  }

  return (
    <section className="personal-review" aria-labelledby="review-heading">
      <h2 id="review-heading">Your personal review</h2>
      <p className="review-note">
        Personal ratings and reviews stay in this browser. They are not posted
        publicly.
      </p>
      {savedReview && (
        <div className="saved-review">
          <h3>Saved review</h3>
          <p className="personal-rating">Your rating: {savedReview.rating}/5</p>
          <p className="review-text">{savedReview.text}</p>
          <p className="review-note">
            You can edit your rating and review below.
          </p>
        </div>
      )}
      <form noValidate onSubmit={handleSubmit}>
        <div className="review-field">
          <label htmlFor="review-rating">Rating</label>
          <select
            id="review-rating"
            value={rating}
            onChange={(event) => {
              setRating(event.target.value);
              setSaved(false);
            }}
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={errors.rating ? "rating-error" : undefined}
          >
            <option value="">Choose a rating</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value} / 5
              </option>
            ))}
          </select>
          {errors.rating && (
            <p id="rating-error" className="form-error" role="alert">
              {errors.rating}
            </p>
          )}
        </div>
        <div className="review-field">
          <label htmlFor="review-text">Review</label>
          <textarea
            id="review-text"
            rows="5"
            maxLength={REVIEW_LIMIT}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setSaved(false);
            }}
            aria-invalid={Boolean(errors.text)}
            aria-describedby={`review-limit${errors.text ? " review-error" : ""}`}
          />
          <p id="review-limit" className="review-note">
            {text.length} / {REVIEW_LIMIT} characters
          </p>
          {errors.text && (
            <p id="review-error" className="form-error" role="alert">
              {errors.text}
            </p>
          )}
        </div>
        <button className="button button-primary" type="submit">
          Save review
        </button>
        {saved && (
          <p className="review-confirmation" role="status">
            {storageWarning.includes("only for this visit")
              ? "Review saved for this visit. Browser storage is unavailable."
              : "Review saved in this browser."}
          </p>
        )}
      </form>
    </section>
  );
}
