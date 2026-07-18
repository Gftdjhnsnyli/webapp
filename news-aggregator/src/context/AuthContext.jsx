import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('newsreader.user') || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('newsreader.token'));
  const [checking, setChecking] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    apiRequest('/auth/me', { token })
      .then((data) => {
        setUser(data.user);
        localStorage.setItem('newsreader.user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('newsreader.token');
        localStorage.removeItem('newsreader.user');
        setToken(null);
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, [token]);

  async function authenticate(path, body) {
    const data = await apiRequest(path, { method: 'POST', body });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('newsreader.token', data.token);
    localStorage.setItem('newsreader.user', JSON.stringify(data.user));
    return data.user;
  }

  async function login(email, password) {
    return authenticate('/auth/login', { email, password });
  }

  async function register(name, email, password) {
    return authenticate('/auth/register', { name, email, password });
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('newsreader.token');
    localStorage.removeItem('newsreader.user');
  }

  return <AuthContext.Provider value={{ user, token, checking, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
