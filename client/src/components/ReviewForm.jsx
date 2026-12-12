import { useState } from 'react';
import { apiDelete, apiPut, getErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StarInput } from './Rating.jsx';

/** Writes, changes or deletes the user's own review of a book. */
export default function ReviewForm({ bookId, review, onSaved }) {
  const { token } = useAuth();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function send(request) {
    setError('');
    setSubmitting(true);
    try {
      await request();
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(() => apiPut(`/books/${bookId}/reviews/mine`, { rating, comment }, token));
  }

  function handleDelete() {
    send(() => apiDelete(`/books/${bookId}/reviews/mine`, token));
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <StarInput value={rating} onChange={setRating} />
      <label className="field">
        Comment (optional)
        <textarea
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={submitting}>
          {review ? 'Update review' : 'Post review'}
        </button>
        {review && (
          <button type="button" onClick={handleDelete} disabled={submitting}>
            Delete review
          </button>
        )}
      </div>
    </form>
  );
}
