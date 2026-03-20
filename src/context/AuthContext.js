import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import api from '../lib/api';
import { saveAuth, getToken, getUser, clearAuth } from '../lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = getUser();
    if (storedUser && getToken()) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login/', { email, password });
    saveAuth(data.token, data.user, data.refresh_token);
    setUser(data.user);
    router.push('/dashboard');
  };

  const register = async (username, email, password, role = 'member') => {
    const { data } = await api.post('/api/auth/register/', { username, email, password, role });
    saveAuth(data.token, data.user, data.refresh_token);
    setUser(data.user);
    router.push('/dashboard');
  };

  const logout = async () => {
    try { await api.post('/api/auth/logout/'); } catch {}
    clearAuth();
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
