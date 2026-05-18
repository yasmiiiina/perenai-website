import { createContext, useEffect, useMemo, useState } from "react";

import { authApi } from "../services/auth";
import { clearToken, getToken, setToken } from "../utils/token";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const profile = await authApi.me();
    setUser(profile);
    return profile;
  };

  useEffect(() => {
    const bootstrap = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await fetchUser();
      } catch {
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const loginWithToken = async (accessToken) => {
    setToken(accessToken);
    await fetchUser();
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, loginWithToken, logout, fetchUser }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
