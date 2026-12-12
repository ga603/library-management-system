import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiPost, getErrorMessage } from '../api.js';
import BookCard from '../components/BookCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, clearList } = useReadingList();
  const { token, logout } = useAuth();
  const [error, setError] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  async function handleBorrow() {
    setError('');
    setSubmitting(true);
    try {
      const bookIds = books.map((book) => book.id);
      await apiPost('/borrow-requests', { bookIds }, token);
      setSentCount(bookIds.length);
      clearList();
    } catch (err) {
      if (err.status === 401) {
        logout();
        setError('Your login has expired. Log in again to borrow.');
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <title>Reading list · Library Catalog</title>
      <h1>Reading list</h1>
      {books.length === 0 ? (
        <div className="message" role="status">
          {sentCount > 0 ? (
            <>
              <h2>Borrow request sent</h2>
              <p>
                You asked to borrow {sentCount} {sentCount === 1 ? 'book' : 'books'}. A librarian
                will review your request. Follow it in <Link to="/my-library">My library</Link>.
              </p>
            </>
          ) : (
            <p>Your reading list is empty. Add books to it from the catalog.</p>
          )}
          <Link to="/">Browse all books</Link>
        </div>
      ) : (
        <>
          <div className="list-summary">
            <p>
              {books.length} {books.length === 1 ? 'book' : 'books'}, saved in this browser
            </p>
            <div className="list-actions">
              {token ? (
                <button
                  type="button"
                  className="primary"
                  onClick={handleBorrow}
                  disabled={submitting}
                >
                  {submitting ? 'Sending…' : 'Request to borrow'}
                </button>
              ) : (
                <Link to="/login" state={{ from: '/reading-list' }}>
                  Log in to borrow
                </Link>
              )}
              <button type="button" onClick={clearList} disabled={submitting}>
                Clear list
              </button>
            </div>
          </div>
          {error && (
            <p className="form-error list-error" role="alert">
              {error}
            </p>
          )}
          <div className="grid">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
