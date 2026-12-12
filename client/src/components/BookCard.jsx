import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';
import { BookRating } from './Rating.jsx';
import ReadingListButton from './ReadingListButton.jsx';

export default function BookCard({ book }) {
  return (
    <article className="card">
      <Link to={`/books/${book.id}`}>
        <BookCover book={book} />
        <h2>{book.title}</h2>
        <p>{book.author}</p>
        <p className="card-genre">{book.genre.name}</p>
        <BookRating book={book} />
      </Link>
      <ReadingListButton book={book} />
    </article>
  );
}
