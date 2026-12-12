const STARS = [1, 2, 3, 4, 5];

/** Shows a rating from 0 to 5 as stars, filling part of a star if needed. */
export function Stars({ rating }) {
  return (
    <span className="stars" role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="stars-filled" style={{ width: `${(rating / 5) * 100}%` }}>
        ★★★★★
      </span>
      ★★★★★
    </span>
  );
}

/** A book's average rating. Shows nothing if it has no reviews. */
export function BookRating({ book }) {
  if (!book.reviewCount) return null;
  return (
    <p className="book-rating">
      <Stars rating={book.averageRating} /> {book.averageRating.toFixed(1)} ({book.reviewCount})
    </p>
  );
}

/** Radio buttons that look like stars, so they also work with a keyboard. */
export function StarInput({ value, onChange }) {
  return (
    <fieldset className="star-input">
      <legend>Your rating</legend>
      {STARS.map((star) => (
        <label key={star} className={star <= value ? 'selected' : ''}>
          <input
            type="radio"
            name="rating"
            value={star}
            checked={star === value}
            onChange={() => onChange(star)}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            required
          />
          <span aria-hidden="true">★</span>
        </label>
      ))}
    </fieldset>
  );
}
