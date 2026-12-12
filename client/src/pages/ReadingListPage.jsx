import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, clearList } = useReadingList();

  return (
    <>
      <title>Reading list · Library Catalog</title>
      <h1>Reading list</h1>
      {books.length === 0 ? (
        <div className="message">
          <p>Your reading list is empty. Add books to it from the catalog.</p>
          <Link to="/">Browse all books</Link>
        </div>
      ) : (
        <>
          <div className="list-summary">
            <p>
              {books.length} {books.length === 1 ? 'book' : 'books'}, saved in this browser
            </p>
            <button type="button" onClick={clearList}>
              Clear list
            </button>
          </div>
          <div className="grid">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
