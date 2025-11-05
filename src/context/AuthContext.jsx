import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const persistToken = useCallback((newToken) => {
    setToken(newToken || "");
    if (newToken) localStorage.setItem("token", newToken);
    else localStorage.removeItem("token");
  }, []);

  const loadMe = useCallback(async () => {
    if (!token || loadingRef.current) {
      if (!token) {
        setUser(null);
      }
      return null;
    }

    loadingRef.current = true;
    setLoading(true);

    try {
      const { data } = await authApi.me();
      if (mountedRef.current) {
        setUser(data?.data || data?.user || data);
      }
      return data;
    } catch (e) {
      if (mountedRef.current) {
        persistToken("");
        setUser(null);
      }
      return null;
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
      loadingRef.current = false;
    }
  }, [token, persistToken]);

  // Load user only once on mount if token exists
  useEffect(() => {
    if (token && !user && !loadingRef.current) {
      loadMe();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // Handle token changes (but not initial mount)
  useEffect(() => {
    if (token && user === null && !loadingRef.current) {
      loadMe();
    } else if (!token) {
      setUser(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]); // Only depend on token, not loadMe

  const login = useCallback(
    async ({ email, password }) => {
      const { data } = await authApi.login({ email, password });
      const t = data?.token;
      if (t) persistToken(t);
      await loadMe();
      return data;
    },
    [persistToken, loadMe]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const { data } = await authApi.register({ name, email, password });
      const t = data?.token;
      if (t) persistToken(t);
      await loadMe();
      return data;
    },
    [persistToken, loadMe]
  );

  const logout = useCallback(() => {
    persistToken("");
    setUser(null);
  }, [persistToken]);

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, loadMe }),
    [token, user, loading, login, register, logout, loadMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
