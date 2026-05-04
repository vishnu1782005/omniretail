import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pos_token');
    if (token) {
      authAPI.getMe()
        .then(res => setStaff(res.staff))
        .catch(() => localStorage.removeItem('pos_token'))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('pos_token', res.token);
    setStaff(res.staff);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('pos_token');
    setStaff(null);
  };

  return <AuthContext.Provider value={{ staff, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
