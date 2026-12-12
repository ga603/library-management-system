import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' };
const UNREACHABLE = 'The library server could not be reached. Try again.';

/** Today's date in the user's time zone, as YYYY-MM-DD. */
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const { token, logout } = useAuth();
  const [spaces, setSpaces] = useState(null);
  const [spacesFailed, setSpacesFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setSpacesFailed(false);

    apiGet('/spaces', { signal: controller.signal })
      .then(setSpaces)
      .catch(() => {
        if (!controller.signal.aborted) setSpacesFailed(true);
      });

    return () => controller.abort();
  }, [attempt]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
    setBooking(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBooking(null);

    // These are in the user's time zone. toISOString() converts them to UTC.
    const start = new Date(`${form.date}T${form.startTime}`);
    const end = new Date(`${form.date}T${form.endTime}`);
    if (start <= new Date()) {
      setError('Choose a start time in the future.');
      return;
    }
    if (end <= start) {
      setError('The end time must be after the start time.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiPost(
        '/bookings',
        {
          spaceId: Number(form.spaceId),
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        },
        token,
      );
      setBooking(created);
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err.status === 401) {
        logout(); // The login expired. ProtectedRoute then shows the login page.
      } else {
        setError(err.status ? err.message : UNREACHABLE);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (spacesFailed) {
    return (
      <div className="message" role="alert">
        <h1>The spaces could not be loaded</h1>
        <p>Check that the library server is running, then try again.</p>
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="form-page">
      <title>Book a space · Library Catalog</title>
      <h1>Book a space</h1>
      <form onSubmit={handleSubmit}>
        <label className="field">
          Space
          <select
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            disabled={!spaces}
            required
          >
            <option value="">{spaces ? 'Choose a space' : 'Loading spaces…'}</option>
            {spaces?.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Date
          <input
            type="date"
            name="date"
            value={form.date}
            min={getToday()}
            onChange={handleChange}
            required
          />
        </label>
        <div className="field-row">
          <label className="field">
            Start time
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            End time
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
            />
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={submitting || !spaces}>
          {submitting ? 'Booking…' : 'Book space'}
        </button>
        {booking && (
          <p className="form-note" role="status">
            <strong>{booking.space.name} is booked.</strong>{' '}
            {new Date(booking.startTime).toLocaleString([], {
              dateStyle: 'full',
              timeStyle: 'short',
            })}{' '}
            to {new Date(booking.endTime).toLocaleTimeString([], { timeStyle: 'short' })}
          </p>
        )}
      </form>
    </div>
  );
}
