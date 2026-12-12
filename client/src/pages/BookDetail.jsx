import { Link, useParams } from 'react-router-dom';
import BookCover from '../components/BookCover.jsx';
import LoadState from '../components/LoadState.jsx';
import { BookRating } from '../components/Rating.jsx';
import ReadingListButton from '../components/ReadingListButton.jsx';
import ReviewSection from '../components/ReviewSection.jsx';
import { useApi } from '../hooks/useApi.js';

export default function BookDetail() {
  const { id } = useParams();
  const { data: book, error, reload } = useApi(`/books/${encodeURIComponent(id)}`);

  if (!book) {
    // 404: no such book. 400: the id in the address is not a number.
    const notFound = error?.status === 404 || error?.status === 400;
    return (
      <>
        <BackLink />
        {notFound ? (
          <div className="message" role="alert">
            <h1>Book not found</h1>
            <p>It may have been removed from the catalog.</p>
          </div>
        ) : (
          <LoadState error={error} onRetry={reload} />
        )}
      </>
    );
  }

  return (
    <>
      <title>{`${book.title} · Library Catalog`}</title>
      <BackLink />
      <article className="detail">
        <BookCover book={book} />
        <div>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <BookRating book={book} />
          <dl>
            <dt>Genre</dt>
            <dd>{book.genre.name}</dd>
            {book.publishedYear !== null && (
              <>
                <dt>Published</dt>
                <dd>{book.publishedYear}</dd>
              </>
            )}
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt>Available</dt>
            <dd>
              {book.availableCopies} of {book.totalCopies}{' '}
              {book.totalCopies === 1 ? 'copy' : 'copies'}
            </dd>
          </dl>
          <ReadingListButton book={book} />
        </div>
      </article>
      <ReviewSection key={book.id} bookId={book.id} onChange={reload} />
    </>
  );
}

function BackLink() {
  return (
    <Link to="/" className="back-link">
      ← All books
    </Link>
  );
}
