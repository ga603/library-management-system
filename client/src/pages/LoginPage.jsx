import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { apiPost } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, saveSession } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Runs after a successful login, or if the user is already logged in.
  if (token) {
    return <Navigate to={location.state?.from ?? '/'} replace />;
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      // saveSession stores the returned JWT in localStorage.
      saveSession(await apiPost('/auth/login', form));
    } catch (err) {
      setError(err.status ? err.message : 'The library server could not be reached. Try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="form-page">
      <title>Log in · Library Catalog</title>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit}>
        <label className="field">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </label>
        <label className="field">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p>
        No account yet?{' '}
        <Link to="/register" state={location.state}>
          Register
        </Link>
      </p>
    </div>
  );
}
