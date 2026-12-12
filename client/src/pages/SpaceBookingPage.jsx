import { useState } from 'react';

// Sample spaces. Load these from the API once it has a spaces endpoint.
const SPACES = ['Study Room A', 'Study Room B', 'Meeting Room', 'Computer Lab'];

const EMPTY_FORM = { space: '', date: '', startTime: '', endTime: '' };

/** Today's date in the user's time zone, as YYYY-MM-DD. */
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function validate({ date, startTime, endTime }) {
  if (new Date(`${date}T${startTime}`) <= new Date()) {
    return 'Choose a start time in the future.';
  }
  // Times are HH:MM in 24-hour form, so they can be compared as text.
  if (endTime <= startTime) {
    return 'The end time must be after the start time.';
  }
  return '';
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
    setChecked(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const problem = validate(form);
    setError(problem);
    // The API has no bookings endpoint yet. When it does, send `form` here.
    setChecked(!problem);
  }

  return (
    <div className="form-page">
      <title>Book a space · Library Catalog</title>
      <h1>Book a space</h1>
      <form onSubmit={handleSubmit}>
        <label className="field">
          Space
          <select name="space" value={form.space} onChange={handleChange} required>
            <option value="">Choose a space</option>
            {SPACES.map((space) => (
              <option key={space} value={space}>
                {space}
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
        <button type="submit" className="primary">
          Request booking
        </button>
        {checked && (
          <p className="form-note" role="status">
            <strong>Your booking has not been sent.</strong> The details for {form.space} are
            valid, but online booking isn’t available yet.
          </p>
        )}
      </form>
    </div>
  );
}
