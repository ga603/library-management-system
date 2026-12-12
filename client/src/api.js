const API_URL = import.meta.env.VITE_API_URL;

/**
 * Calls the API and returns the JSON response. Throws an error if it fails;
 * `error.status` is the HTTP status, or undefined if the API can't be reached.
 */
async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    // Validation errors from the API come as a list of messages.
    const body = await response.json().catch(() => ({}));
    const error = new Error([body.message ?? 'Request failed'].flat().join('. '));
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export function apiGet(path, { signal } = {}) {
  return request(path, { signal });
}

export function apiPost(path, data) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
