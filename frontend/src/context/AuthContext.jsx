import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('carenest_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('carenest_token'));

  const persistAuth = useCallback((authData) => {
    localStorage.setItem('carenest_token', authData.token);
    localStorage.setItem('carenest_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
    return authData.user;
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return persistAuth(res.data);
  }, [persistAuth]);

  const registerPatient = useCallback(async (payload) => {
    const res = await api.post('/auth/register', payload);
    return persistAuth(res.data);
  }, [persistAuth]);

  const logout = useCallback(() => {
    localStorage.removeItem('carenest_token');
    localStorage.removeItem('carenest_user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token && user), login, registerPatient, logout }),
    [user, token, login, registerPatient, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient';
    case 'DOCTOR':
      return '/doctor';
    case 'HOSPITAL_COMMITTEE':
      return '/committee';
    case 'LAB_ASSISTANT':
      return '/lab';
    case 'PLATFORM_ADMIN':
      return '/admin';
    default:
      return '/';
  }
}
