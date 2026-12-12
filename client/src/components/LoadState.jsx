import { getErrorMessage } from '../api.js';

/** Shown in place of data from useApi while it loads or after it fails. */
export default function LoadState({ error, onRetry }) {
  if (!error) {
    return (
      <p className="message" role="status">
        Loading…
      </p>
    );
  }
  return (
    <div className="message" role="alert">
      <p>{getErrorMessage(error)}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
