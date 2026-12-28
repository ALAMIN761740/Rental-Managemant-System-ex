import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authContextObject.js";
import * as authApi from "../services/auth.api.js";

// Keeps the logged-in user for the whole app. The token itself stays in an
// HttpOnly cookie, so JavaScript never stores it.
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshUser = useCallback(
    () =>
      authApi
        .getCurrentUser()
        .then((current) => {
          setUser(current);
          setError("");
        })
        .catch((failure) => {
          setUser(null);
          // 401 just means "not logged in".
          setError(failure.status === 401 ? "" : failure.message);
        })
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    refreshUser();
    const handleExpired = () => setUser(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, [refreshUser]);

  const register = async (values) => {
    setUser(await authApi.register(values));
    setError("");
  };
  const login = async (values) => {
    setUser(await authApi.login(values));
    setError("");
  };
  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };
  const updateProfile = async (values) => setUser(await authApi.updateProfile(values));

  const value = {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    refreshUser,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
