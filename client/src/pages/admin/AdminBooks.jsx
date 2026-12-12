import { useCallback, useState } from 'react';
import { apiDelete, getErrorMessage } from '../../api.js';
import BookForm from '../../components/BookForm.jsx';
import LoadState from '../../components/LoadState.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';

export default function AdminBooks() {
  const { token } = useAuth();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  // null: closed. 'new': adding a book. Otherwise the book being edited.
  const [editing, setEditing] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const { data: genres } = useApi('/genres');
  const { data: result, error, reload } = useApi(
    `/books?${new URLSearchParams({ page, limit: 10, search })}`,
  );

  const handleSearch = useCallback((text) => {
    setSearch(text);
    setPage(1);
  }, []);

  function handleSaved() {
    setEditing(null);
    reload();
  }

  async function handleDelete(book) {
    if (!window.confirm(`Delete “${book.title}” from the catalog?`)) return;
    setDeleteError('');
    try {
      await apiDelete(`/books/${book.id}`, token);
      // Go back a page if this was the last book on it.
      if (result.data.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setDeleteError(
        err.status === 409
          ? `“${book.title}” can’t be deleted because it has been borrowed or requested.`
          : getErrorMessage(err),
      );
    }
  }

  return (
    <>
      <div className="toolbar">
        <SearchBar onSearch={handleSearch} />
        <button
          type="button"
          className="primary"
          disabled={!genres}
          onClick={() => setEditing('new')}
        >
          Add book
        </button>
      </div>
      {deleteError && (
        <p className="form-error" role="alert">
          {deleteError}
        </p>
      )}
      {!result && <LoadState error={error} onRetry={reload} />}
      {result?.data.length === 0 && <p className="message">No books found.</p>}
      {result?.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Genre</th>
                  <th>ISBN</th>
                  <th className="number">Copies</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((book) => (
                  <tr key={book.id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.genre.name}</td>
                    <td>{book.isbn}</td>
                    <td className="number">{book.totalCopies}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          disabled={!genres}
                          aria-label={`Edit ${book.title}`}
                          onClick={() => setEditing(book)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${book.title}`}
                          onClick={() => handleDelete(book)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={result.meta.totalPages} onChange={setPage} />
        </>
      )}
      {editing && (
        <BookForm
          book={editing === 'new' ? null : editing}
          genres={genres}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
