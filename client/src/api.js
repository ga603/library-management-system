// A slash at the end of the address would turn /books into //books, which the API rejects.
const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

/**
 * Calls the API and returns the JSON response. Pass the login token for routes
 * that need one. Throws an error if it fails; `error.status` is the HTTP
 * status, or undefined if the API can't be reached.
 */
async function request(method, path, { data, token, signal } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    headers: {
      ...(data && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: data && JSON.stringify(data),
  });
  if (!response.ok) {
    // Validation errors from the API come as a list of messages.
    const body = await response.json().catch(() => ({}));
    const error = new Error([body.message ?? 'Request failed'].flat().join('. '));
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const apiGet = (path, options) => request('GET', path, options);
export const apiPost = (path, data, token) => request('POST', path, { data, token });
export const apiPut = (path, data, token) => request('PUT', path, { data, token });
export const apiPatch = (path, data, token) => request('PATCH', path, { data, token });
export const apiDelete = (path, token) => request('DELETE', path, { token });

/** Turns an error from the functions above into a message for the user. */
export function getErrorMessage(error) {
  return error.status
    ? error.message
    : 'The library server could not be reached. Try again in a moment.';
}
