import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="message">
      <title>Page not found · Library Catalog</title>
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/">Browse all books</Link>
    </div>
  );
}
