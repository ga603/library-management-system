import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { apiPost } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function getErrorMessage(error) {
  if (!error.status) return 'The library server could not be reached. Try again.';
  if (error.status === 409) return 'An account with this email already exists. Log in instead.';
  return error.message;
}

export default function RegisterPage() {
  const { token, saveSession } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Registering also logs the user in, so send them on.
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
      saveSession(await apiPost('/auth/register', { ...form, name: form.name.trim() }));
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="form-page">
      <title>Register · Library Catalog</title>
      <h1>Create an account</h1>
      <form onSubmit={handleSubmit}>
        <label className="field">
          Name
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />
        </label>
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
          Password (at least 8 characters)
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p>
        Already registered?{' '}
        <Link to="/login" state={location.state}>
          Log in
        </Link>
      </p>
    </div>
  );
}
