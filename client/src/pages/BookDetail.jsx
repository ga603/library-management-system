import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGet } from '../api.js';
import BookCover from '../components/BookCover.jsx';
import ReadingListButton from '../components/ReadingListButton.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setBook(null);
    setError(null);

    apiGet(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setBook)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err);
      });

    return () => controller.abort();
  }, [id, attempt]);

  if (error) {
    // 404: no such book. 400: the id in the address is not a number.
    const notFound = error.status === 404 || error.status === 400;
    return (
      <>
        <BackLink />
        <div className="message" role="alert">
          <h1>{notFound ? 'Book not found' : 'This book could not be loaded'}</h1>
          <p>
            {notFound
              ? 'It may have been removed from the catalog.'
              : 'Check that the library server is running, then try again.'}
          </p>
          {!notFound && (
            <button type="button" onClick={() => setAttempt(attempt + 1)}>
              Try again
            </button>
          )}
        </div>
      </>
    );
  }

  if (!book) {
    return (
      <>
        <BackLink />
        <p className="message" role="status">
          Loading book…
        </p>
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
            <dt>Total copies</dt>
            <dd>{book.totalCopies}</dd>
          </dl>
          <ReadingListButton book={book} />
        </div>
      </article>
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
