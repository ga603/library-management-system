const API_URL = import.meta.env.VITE_API_URL;

/** GETs a path from the API. Throws an error with a `status` if it fails. */
export async function apiGet(path, { signal } = {}) {
  const response = await fetch(`${API_URL}${path}`, { signal });
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}
