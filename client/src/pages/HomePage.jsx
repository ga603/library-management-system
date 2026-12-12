import { useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  // Shared filter state: the controls change it and BookGrid reads it.
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');

  return (
    <>
      <title>Library Catalog</title>
      <h1>Find a book</h1>
      <div className="filters">
        <SearchBar onSearch={setSearch} />
        <GenreFilter value={genreId} onChange={setGenreId} />
      </div>
      {/* A new key resets the grid to page 1 when a filter changes. */}
      <BookGrid key={`${genreId}|${search}`} genreId={genreId} search={search} />
    </>
  );
}
