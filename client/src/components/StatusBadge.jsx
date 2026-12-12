const LABELS = {
  PENDING: 'Waiting for approval',
  APPROVED: 'On loan',
  REJECTED: 'Declined',
  RETURNED: 'Returned',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
};

/** The status of a borrow request or a booking. */
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{LABELS[status]}</span>;
}
