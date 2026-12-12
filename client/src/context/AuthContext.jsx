import { createContext, useContext, useState } from 'react';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const AuthContext = createContext(null);

/** Reads the expiry time inside the JWT. Damaged tokens count as expired. */
function isExpired(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function loadSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY));
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [saved, setSaved] = useState(loadSession);
  const session = saved && !isExpired(saved.token) ? saved : null;

  /** Takes the response from /auth/login or /auth/register. */
  function saveSession({ accessToken, user }) {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setSaved({ token: accessToken, user });
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSaved(null);
  }

  const value = {
    token: session?.token ?? null,
    user: session?.user ?? null,
    saveSession,
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  return useContext(AuthContext);
}
