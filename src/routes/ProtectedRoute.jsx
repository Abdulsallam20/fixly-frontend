import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

// Wrap a group of routes with <ProtectedRoute /> to require login.
// Pass allowedRoles to also require a specific role.
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Remember where the user was going so we can send them back after login.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // <Outlet /> renders whichever child route matched.
  return <Outlet />;
}
