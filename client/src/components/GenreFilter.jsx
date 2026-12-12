import { useEffect, useState } from 'react';
import { apiGet } from '../api.js';

export default function GenreFilter({ value, onChange }) {
  const [genres, setGenres] = useState([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);

    apiGet('/genres', { signal: controller.signal })
      .then(setGenres)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });

    return () => controller.abort();
  }, [attempt]);

  if (failed) {
    return (
      <div className="field">
        Genre
        <button type="button" onClick={() => setAttempt(attempt + 1)}>
          Reload genres
        </button>
      </div>
    );
  }

  return (
    <label className="field">
      Genre
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
    </label>
  );
}
