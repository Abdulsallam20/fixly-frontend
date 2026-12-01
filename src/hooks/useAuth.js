import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Small helper so components write useAuth() instead of useContext(AuthContext).
export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}
