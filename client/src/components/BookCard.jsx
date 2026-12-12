import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="card">
      <BookCover book={book} />
      <h2>{book.title}</h2>
      <p>{book.author}</p>
      <p className="card-genre">{book.genre.name}</p>
    </Link>
  );
}
