import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListButton({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const isListed = books.some((listed) => listed.id === book.id);
  const label = isListed ? 'Remove from list' : 'Add to list';

  return (
    <button
      type="button"
      className={isListed ? 'list-button listed' : 'list-button'}
      aria-label={`${label}: ${book.title}`}
      onClick={() => (isListed ? removeBook(book.id) : addBook(book))}
    >
      {label}
    </button>
  );
}
