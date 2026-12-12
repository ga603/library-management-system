import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../format.js';
import { useApi } from '../hooks/useApi.js';
import LoadState from './LoadState.jsx';
import { Stars } from './Rating.jsx';
import ReviewForm from './ReviewForm.jsx';

/** A book's reviews. `onChange` runs when the user changes their own review. */
export default function ReviewSection({ bookId, onChange }) {
  const { token } = useAuth();
  const { data: reviews, error, reload } = useApi(`/books/${bookId}/reviews`);

  function handleSaved() {
    reload();
    onChange();
  }

  return (
    <section className="reviews">
      <h2>Reviews</h2>
      {token ? (
        <MyReview bookId={bookId} onSaved={handleSaved} />
      ) : (
        <p className="hint">
          <Link to="/login" state={{ from: `/books/${bookId}` }}>
            Log in
          </Link>{' '}
          to review books you have borrowed and returned.
        </p>
      )}
      {!reviews && <LoadState error={error} onRetry={reload} />}
      {reviews?.length === 0 && <p>No reviews yet.</p>}
      {reviews?.length > 0 && (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id}>
              <p>
                <strong>{review.reviewer}</strong> <Stars rating={review.rating} />{' '}
                <span className="hint">{formatDate(review.updatedAt)}</span>
              </p>
              {review.comment && <p className="review-comment">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function MyReview({ bookId, onSaved }) {
  const { data, reload } = useApi(`/books/${bookId}/reviews/mine`);
  if (!data) return null;
  if (!data.canReview) {
    return <p className="hint">You can review this book after you borrow and return it.</p>;
  }

  function handleSaved() {
    reload();
    onSaved();
  }

  // A new key resets the form after the review is created, changed or deleted.
  return (
    <ReviewForm
      key={data.review?.updatedAt ?? 'new'}
      bookId={bookId}
      review={data.review}
      onSaved={handleSaved}
    />
  );
}
