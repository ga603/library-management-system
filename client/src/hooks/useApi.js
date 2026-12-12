import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Loads data from a GET route, sending the login token if there is one.
 * `reload` fetches it again and keeps showing the old data until then.
 */
export function useApi(path) {
  const { token, logout } = useAuth();
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiGet(path, { token, signal: controller.signal })
      .then((data) => setResult({ path, data }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401) logout(); // The login has expired.
        else setResult({ path, error });
      });
    return () => controller.abort();
    // logout is left out because it is a new function on every render.
  }, [path, token, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  // Ignore a result that belongs to a previous path.
  const current = result.path === path ? result : {};
  return { data: current.data, error: current.error, reload };
}
