import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api, {
  getStoredToken,
  isDemoMode,
  setDemoMode,
  setStoredToken,
  storageKeys,
} from '../api/client';
import { DEMO_USER, seedDemoData } from '../api/demoStore';
import { getErrorMessage } from '../api/fitness';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isDemo, setIsDemo] = useState(() => isDemoMode());
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextUser, nextToken, demo = false) => {
    setUser(nextUser);
    setToken(nextToken);
    setIsDemo(demo);
    setStoredToken(nextToken);
    setDemoMode(demo);
    localStorage.setItem(storageKeys.user, JSON.stringify(nextUser));
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    setIsDemo(false);
    setStoredToken(null);
    setDemoMode(false);
    localStorage.removeItem(storageKeys.user);
  }, []);

  useEffect(() => {
    const restore = async () => {
      const storedToken = getStoredToken();
      if (!storedToken) {
        setLoading(false);
        return;
      }

      if (isDemoMode()) {
        const cached = localStorage.getItem(storageKeys.user);
        setUser(cached ? JSON.parse(cached) : DEMO_USER);
        setToken(storedToken);
        setIsDemo(true);
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/api/auth/profile');
        setUser(data);
        setToken(storedToken);
        localStorage.setItem(storageKeys.user, JSON.stringify(data));
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    restore();
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password }) => {
      const { data } = await api.post('/api/auth/login', { email, password });
      const { token: nextToken, ...nextUser } = data;
      persistSession(nextUser, nextToken, false);
      return nextUser;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ username, email, password }) => {
      const { data } = await api.post('/api/auth/register', {
        username,
        email,
        password,
      });
      const { token: nextToken, ...nextUser } = data;
      persistSession(nextUser, nextToken, false);
      return nextUser;
    },
    [persistSession]
  );

  const startDemo = useCallback(() => {
    seedDemoData();
    persistSession(DEMO_USER, 'demo-token', true);
  }, [persistSession]);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      isDemo,
      login,
      register,
      startDemo,
      logout,
      getErrorMessage,
    }),
    [user, token, loading, isDemo, login, register, startDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
