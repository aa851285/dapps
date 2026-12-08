
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing session when website loads
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");

      if (data.success && data.user) {
        setUser(data.user);
        return data.user;
      }

      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Register a new member
  const register = async (formData) => {
    const { data } = await api.post(
      "/auth/register",
      formData
    );

    if (!data.success || !data.user) {
      throw new Error(
        data.message || "Registration failed."
      );
    }

    setUser(data.user);
    return data;
  };

  // Sign in an existing member
  const login = async (credentials) => {
    const { data } = await api.post(
      "/auth/login",
      credentials
    );

    if (!data.success || !data.user) {
      throw new Error(
        data.message || "Login failed."
      );
    }

    setUser(data.user);
    return data;
  };

  // Sign out
  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Named export used by SignIn, SignUp,
// Dashboard and ProtectedRoute
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

export default AuthContext;
