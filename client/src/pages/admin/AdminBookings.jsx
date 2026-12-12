import { useState } from 'react';
import { apiPatch, getErrorMessage } from '../../api.js';
import LoadState from '../../components/LoadState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatTimeRange } from '../../format.js';
import { useApi } from '../../hooks/useApi.js';

export default function AdminBookings() {
  const { token } = useAuth();
  const [cancelError, setCancelError] = useState('');
  const { data: bookings, error, reload } = useApi('/bookings');

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel ${booking.user.name}’s booking of ${booking.space.name}?`)) return;
    setCancelError('');
    try {
      await apiPatch(`/bookings/${booking.id}/cancel`, undefined, token);
      reload();
    } catch (err) {
      setCancelError(getErrorMessage(err));
    }
  }

  if (!bookings) return <LoadState error={error} onRetry={reload} />;
  if (bookings.length === 0) return <p className="message">There are no bookings yet.</p>;

  return (
    <>
      {cancelError && (
        <p className="form-error" role="alert">
          {cancelError}
        </p>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Space</th>
              <th>Patron</th>
              <th>Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.space.name}</td>
                <td>
                  {booking.user.name}
                  <span className="hint">{booking.user.email}</span>
                </td>
                <td>{formatTimeRange(booking.startTime, booking.endTime)}</td>
                <td>
                  <StatusBadge status={booking.status} />
                </td>
                <td>
                  {booking.status === 'CONFIRMED' && new Date(booking.startTime) > new Date() && (
                    <button type="button" onClick={() => handleCancel(booking)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
