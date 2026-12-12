import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Only shows its children to logged-in users, with `role` if it is given. */
export default function ProtectedRoute({ role, children }) {
  const { token, user } = useAuth();
  const location = useLocation();

  if (!token) {
    // Remember this page so the login page can send the user back to it.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && user.role !== role) {
    return (
      <div className="message">
        <h1>Librarians only</h1>
        <p>Your account doesn’t have access to this page.</p>
        <Link to="/">Browse all books</Link>
      </div>
    );
  }
  return children;
}
