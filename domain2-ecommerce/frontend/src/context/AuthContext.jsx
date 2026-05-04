import { createContext, useContext, useState, useEffect } from 'react';
import { customerAPI } from '../services/api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ecom_token');
    if (token) customerAPI.getMe().then(r => setCustomer(r.customer)).catch(() => localStorage.removeItem('ecom_token')).finally(() => setLoading(false));
    else setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await customerAPI.login({ email, password });
    localStorage.setItem('ecom_token', res.token);
    setCustomer(res.customer);
    return res;
  };
  const register = async (data) => {
    const res = await customerAPI.register(data);
    localStorage.setItem('ecom_token', res.token);
    setCustomer(res.customer);
    return res;
  };
  const logout = () => { localStorage.removeItem('ecom_token'); setCustomer(null); };
  return <AuthContext.Provider value={{ customer, loading, login, register, logout, setCustomer }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
