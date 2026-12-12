import { useState } from 'react';
import { apiPatch, getErrorMessage } from '../../api.js';
import LoadState from '../../components/LoadState.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate } from '../../format.js';
import { useApi } from '../../hooks/useApi.js';

// The buttons shown for each status. Other statuses are final.
const ACTIONS = {
  PENDING: [
    { label: 'Approve', status: 'APPROVED' },
    { label: 'Decline', status: 'REJECTED' },
  ],
  APPROVED: [{ label: 'Mark returned', status: 'RETURNED' }],
};

export default function AdminBorrowRequests() {
  const { token } = useAuth();
  const [filter, setFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState('');
  const { data: requests, error, reload } = useApi(
    filter ? `/borrow-requests?status=${filter}` : '/borrow-requests',
  );

  async function handleUpdate(id, status) {
    setUpdateError('');
    setUpdatingId(id);
    try {
      await apiPatch(`/borrow-requests/${id}`, { status }, token);
      reload();
    } catch (err) {
      setUpdateError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      <div className="toolbar">
        <label className="field">
          Show
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All requests</option>
            <option value="PENDING">Waiting for approval</option>
            <option value="APPROVED">On loan</option>
            <option value="RETURNED">Returned</option>
            <option value="REJECTED">Declined</option>
          </select>
        </label>
      </div>
      {updateError && (
        <p className="form-error" role="alert">
          {updateError}
        </p>
      )}
      {!requests && <LoadState error={error} onRetry={reload} />}
      {requests?.length === 0 && <p className="message">There are no requests to show.</p>}
      {requests?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Patron</th>
                <th>Requested</th>
                <th>Due</th>
                <th>Status</th>
                <th className="number">Fine</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>{request.book.title}</td>
                  <td>
                    {request.user.name}
                    <span className="hint">{request.user.email}</span>
                  </td>
                  <td>{formatDate(request.createdAt)}</td>
                  <td>{request.dueDate ? formatDate(request.dueDate) : '–'}</td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td className="number">{Number(request.fineAmount).toFixed(2)}</td>
                  <td>
                    <div className="actions">
                      {ACTIONS[request.status]?.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          disabled={updatingId === request.id}
                          onClick={() => handleUpdate(request.id, action.status)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
