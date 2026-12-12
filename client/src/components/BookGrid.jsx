import { useEffect, useState } from 'react';
import { apiGet } from '../api.js';
import BookCard from './BookCard.jsx';

const PAGE_SIZE = 12;

export default function BookGrid({ genreId, search }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError(null);

    const params = new URLSearchParams({ page, limit: PAGE_SIZE });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    apiGet(`/books?${params}`, { signal: controller.signal })
      .then(setResult)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err);
      });

    // Cancel the old request so a slow response can't replace a newer one.
    return () => controller.abort();
  }, [genreId, search, page, attempt]);

  if (error) {
    return (
      <div className="message" role="alert">
        <h2>The books could not be loaded</h2>
        <p>Check that the library server is running, then try again.</p>
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (!result) {
    return (
      <div role="status">
        <p className="result-count">Loading books…</p>
        <div className="grid" aria-hidden="true">
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <div key={index} className="cover cover-loading" />
          ))}
        </div>
      </div>
    );
  }

  const { data: books, meta } = result;

  if (books.length === 0) {
    return (
      <div className="message" role="status">
        <h2>No books found</h2>
        <p>
          {search || genreId
            ? 'Try a different title or author, or choose another genre.'
            : 'The catalog is empty.'}
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="result-count" role="status">
        {meta.total} {meta.total === 1 ? 'book' : 'books'}
      </p>
      <div className="grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
      {meta.totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
