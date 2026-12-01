import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { SESSION_EXPIRED_EVENT } from "../services/api";
import { decodeToken, isTokenExpired } from "../utils/decodeToken";
import {
  getToken,
  removePendingEmail,
  removeToken,
  setToken,
} from "../utils/storage";

export const AuthContext = createContext(null);

// Build the "user" object from the JWT payload.
const userFromPayload = (payload) => ({
  userId: payload.userId,
  email: payload.email,
  role: payload.role,
  expiresAt: payload.exp * 1000,
});

// Runs once when the app loads: is there a valid token already saved?
const readUserFromStorage = () => {
  const token = getToken();
  if (!token) return null;

  const payload = decodeToken(token);
  if (!payload || isTokenExpired(payload)) {
    removeToken();
    return null;
  }
  return userFromPayload(payload);
};

export function AuthProvider({ children }) {
  // Passing a function to useState means it only runs on the first render.
  const [user, setUser] = useState(readUserFromStorage);

  // Called by VerifyOtpPage after the backend returns { accessToken }.
  const login = useCallback((accessToken) => {
    const payload = decodeToken(accessToken);
    if (!payload) {
      throw new Error("The server returned an invalid token.");
    }
    setToken(accessToken);
    removePendingEmail();
    const loggedInUser = userFromPayload(payload);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  // Fixly has no logout endpoint. Logging out = forgetting the token.
  const logout = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  // The Axios interceptor fires SESSION_EXPIRED_EVENT when the backend
  // rejects our token. We react by clearing the user from state.
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      toast.error("Your session has ended. Please log in again.", {
        toastId: "session-expired", // prevents duplicate toasts
      });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  // Log the user out automatically the moment the token expires
  // (EXPIRES_IN=1hr in the backend .env).
  useEffect(() => {
    if (!user) return undefined;
    const timer = setTimeout(() => {
      removeToken();
      setUser(null);
      toast.info("Your session has expired. Please log in again.", {
        toastId: "session-expired",
      });
    }, user.expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [user]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
