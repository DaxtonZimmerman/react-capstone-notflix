export const REVIEW_LIMIT = 300;

export function getReviewErrors(rating, text) {
  const errors = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Choose a rating from 1 to 5.";
  }
  if (typeof text !== "string" || !text.trim()) {
    errors.text = "Write a review before saving.";
  } else if (text.length > REVIEW_LIMIT) {
    errors.text = `Keep your review to ${REVIEW_LIMIT} characters or fewer.`;
  }
  return errors;
}

export function isValidReview(review) {
  return (
    review !== null &&
    typeof review === "object" &&
    !Array.isArray(review) &&
    Object.keys(getReviewErrors(review.rating, review.text)).length === 0
  );
}
