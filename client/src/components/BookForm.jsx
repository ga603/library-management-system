import { useEffect, useRef, useState } from 'react';
import { apiPatch, apiPost, getErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

/** A dialog that adds a book, or edits `book` if it is given. */
export default function BookForm({ book, genres, onSaved, onClose }) {
  const { token } = useAuth();
  const dialogRef = useRef(null);
  const [form, setForm] = useState({
    title: book?.title ?? '',
    author: book?.author ?? '',
    isbn: book?.isbn ?? '',
    totalCopies: book?.totalCopies ?? 1,
    genreId: book?.genreId ?? '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    const data = {
      ...form,
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    };
    try {
      if (book) await apiPatch(`/books/${book.id}`, data, token);
      else await apiPost('/books', data, token);
      onSaved();
    } catch (err) {
      setError(
        err.status === 409 ? 'Another book already has this ISBN.' : getErrorMessage(err),
      );
      setSubmitting(false);
    }
  }

  return (
    <dialog ref={dialogRef} onCancel={onClose} aria-labelledby="book-form-title">
      <form onSubmit={handleSubmit}>
        <h2 id="book-form-title">{book ? 'Edit book' : 'Add a book'}</h2>
        <label className="field">
          Title
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label className="field">
          Author
          <input name="author" value={form.author} onChange={handleChange} required />
        </label>
        <label className="field">
          ISBN
          <input name="isbn" value={form.isbn} onChange={handleChange} required />
        </label>
        <div className="field-row">
          <label className="field">
            Copies
            <input
              type="number"
              name="totalCopies"
              min={1}
              value={form.totalCopies}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            Genre
            <select name="genreId" value={form.genreId} onChange={handleChange} required>
              <option value="">Choose a genre</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="primary" disabled={submitting}>
            {book ? 'Save changes' : 'Add book'}
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </form>
    </dialog>
  );
}
