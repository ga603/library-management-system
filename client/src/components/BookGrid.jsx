import { useEffect, useState } from 'react';
import { apiGet, getErrorMessage } from '../api.js';
import BookCard from './BookCard.jsx';
import Pagination from './Pagination.jsx';

const PAGE_SIZE = 12;
const SLOW_AFTER_MS = 4000;

export default function BookGrid({ genreId, search }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [isSlow, setIsSlow] = useState(false);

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

  // The free hosting plan stops the API when nobody uses it, and starting it
  // again takes a while. Explain a long wait.
  const isLoading = !result && !error;
  useEffect(() => {
    setIsSlow(false);
    if (!isLoading) return undefined;
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (error) {
    return (
      <div className="message" role="alert">
        <h2>The books could not be loaded</h2>
        <p>{getErrorMessage(error)}</p>
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (!result) {
    return (
      <div role="status">
        <p className="result-count">
          {isSlow
            ? 'The library server is waking up. This can take up to a minute…'
            : 'Loading books…'}
        </p>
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
      <Pagination page={page} totalPages={meta.totalPages} onChange={setPage} />
    </>
  );
}
