import { useEffect, useState } from 'react';

const DELAY_MS = 400;

export default function SearchBar({ onSearch }) {
  const [text, setText] = useState('');

  // Wait until typing pauses. Each keystroke clears the previous timer, so
  // only the last one calls onSearch.
  useEffect(() => {
    const timer = setTimeout(() => onSearch(text.trim()), DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <label className="field field-search">
      Search by title or author
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        autoComplete="off"
      />
    </label>
  );
}
