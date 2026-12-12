import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiPatch, getErrorMessage } from '../api.js';
import LoadState from '../components/LoadState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatTimeRange } from '../format.js';
import { useApi } from '../hooks/useApi.js';

export default function MyLibraryPage() {
  return (
    <>
      <title>My library · Library Catalog</title>
      <h1>My library</h1>
      <MyLoans />
      <MyBookings />
    </>
  );
}

function getLoanNote({ status, dueDate, returnDate, fineAmount }) {
  if (status === 'APPROVED') {
    return new Date(dueDate) < new Date()
      ? `Overdue since ${formatDate(dueDate)}`
      : `Return by ${formatDate(dueDate)}`;
  }
  if (status === 'RETURNED') {
    const fine = Number(fineAmount);
    return `${formatDate(returnDate)}${fine > 0 ? `, late fine ${fine.toFixed(2)}` : ''}`;
  }
  return '';
}

function MyLoans() {
  const { data: requests, error, reload } = useApi('/borrow-requests/mine');

  return (
    <section className="section">
      <h2>Borrowed books</h2>
      {!requests && <LoadState error={error} onRetry={reload} />}
      {requests?.length === 0 && (
        <p>
          You haven’t borrowed anything yet. Add books to your{' '}
          <Link to="/reading-list">reading list</Link> and request them there.
        </p>
      )}
      <ul className="rows">
        {requests?.map((request) => (
          <li key={request.id}>
            <div>
              <Link to={`/books/${request.book.id}`}>{request.book.title}</Link>
              <p className="hint">{request.book.author}</p>
            </div>
            <div className="row-status">
              <StatusBadge status={request.status} />
              {getLoanNote(request) && <span>{getLoanNote(request)}</span>}
              {request.status === 'RETURNED' && (
                <Link to={`/books/${request.book.id}`}>Write a review</Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MyBookings() {
  const { token } = useAuth();
  const { data: bookings, error, reload } = useApi('/bookings/mine');
  const [cancelError, setCancelError] = useState('');

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel your booking of ${booking.space.name}?`)) return;
    setCancelError('');
    try {
      await apiPatch(`/bookings/${booking.id}/cancel`, undefined, token);
      reload();
    } catch (err) {
      setCancelError(getErrorMessage(err));
    }
  }

  return (
    <section className="section">
      <h2>Space bookings</h2>
      {cancelError && (
        <p className="form-error" role="alert">
          {cancelError}
        </p>
      )}
      {!bookings && <LoadState error={error} onRetry={reload} />}
      {bookings?.length === 0 && (
        <p>
          You have no bookings. <Link to="/book-space">Book a space</Link>
        </p>
      )}
      <ul className="rows">
        {bookings?.map((booking) => (
          <li key={booking.id}>
            <div>
              <strong>{booking.space.name}</strong>
              <p className="hint">{formatTimeRange(booking.startTime, booking.endTime)}</p>
            </div>
            <div className="row-status">
              <StatusBadge status={booking.status} />
              {booking.status === 'CONFIRMED' && new Date(booking.startTime) > new Date() && (
                <button type="button" onClick={() => handleCancel(booking)}>
                  Cancel
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
