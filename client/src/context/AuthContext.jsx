import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('trinity_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('trinity_token')) return;
    apiRequest('/auth/me')
      .then((data) => {
        setUser(data.user);
        localStorage.setItem('trinity_user', JSON.stringify(data.user));
      })
      .catch((error) => {
        if (error.status === 401 || error.status === 403) logout();
      });
  }, []);

  const persistSession = (data) => {
    localStorage.setItem('trinity_token', data.token);
    localStorage.setItem('trinity_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (payload) => {
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: payload });
      persistSession(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', { method: 'POST', body: payload });
      persistSession(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('trinity_token');
    localStorage.removeItem('trinity_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
