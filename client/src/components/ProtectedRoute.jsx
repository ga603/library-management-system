import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    // Remember this page so the login page can send the user back to it.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
