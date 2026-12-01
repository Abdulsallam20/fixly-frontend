import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { DASHBOARD_BY_ROLE } from "../utils/constants";

// /dashboard sends each role to its own dashboard.
export default function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={DASHBOARD_BY_ROLE[user.role] || "/"} replace />;
}
