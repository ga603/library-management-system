import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  const { user, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="site-header-content">
        <Link to="/" className="site-name">
          Library Catalog
        </Link>
        <nav aria-label="Main">
          <NavLink to="/reading-list">Reading list ({books.length})</NavLink>
          <NavLink to="/book-space">Book a space</NavLink>
          {user ? (
            <>
              <NavLink to="/my-library">My library</NavLink>
              {user.role === 'LIBRARIAN' && <NavLink to="/admin">Admin</NavLink>}
              <span className="nav-user">{user.name}</span>
              <button type="button" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
