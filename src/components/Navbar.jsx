import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useAuth from "../hooks/useAuth";
import { ROLE_LABELS } from "../utils/constants";

// Links shown to each role, in addition to the public links.
const LINKS_BY_ROLE = {
  house_owner: [
    { to: "/owner/dashboard", label: "Dashboard" },
    { to: "/bookings", label: "My Bookings" },
  ],
  artisan: [
    { to: "/artisan/dashboard", label: "Dashboard" },
    { to: "/bookings", label: "Job Requests" },
  ],
  admin: [
    { to: "/admin", label: "Analytics" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/deleted-users", label: "Deleted Users" },
    { to: "/bookings", label: "All Bookings" },
  ],
};

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive
      ? "bg-emerald-50 text-emerald-700"
      : "text-slate-600 hover:text-slate-900"
  }`;

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("You have been logged out.");
    navigate("/");
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-4 text-xl font-bold text-emerald-700">
          Fixly
        </Link>

        <NavLink to="/artisans" className={linkClass}>
          Find Artisans
        </NavLink>

        {isAuthenticated &&
          LINKS_BY_ROLE[user.role]?.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}

        <div className="ml-auto flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <NavLink to="/account" className={linkClass}>
                {user.email}
                <span className="ml-1 text-xs text-slate-400">
                  ({ROLE_LABELS[user.role]})
                </span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link
                to="/register"
                className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
