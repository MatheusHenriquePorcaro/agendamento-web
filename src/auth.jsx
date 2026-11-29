import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, clearToken, getToken, setToken } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  const refresh = useCallback(async () => {
    try {
      setMe(await api('/api/me'));
    } catch {
      setMe(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getToken()) refresh();
    else setLoading(false);
  }, [refresh]);

  const login = async (email, password) => {
    const t = await api('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
    setToken(t.accessToken);
    await refresh();
  };

  const register = async (data) => {
    const t = await api('/api/auth/register', { method: 'POST', body: data, auth: false });
    setToken(t.accessToken);
    await refresh();
  };

  const logout = () => {
    clearToken();
    setMe(null);
  };

  return (
    <AuthContext.Provider value={{ me, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
