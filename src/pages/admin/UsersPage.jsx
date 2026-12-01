import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useAuth from "../../hooks/useAuth";
import { deleteUser, getUsers } from "../../services/adminService";
import { INPUT_CLASS, ROLE_LABELS } from "../../utils/constants";
import { getErrorMessage, isNotFound } from "../../utils/errors";
import { formatDate } from "../../utils/formatters";

// Integrates GET /admin/users and DELETE /admin/user/:user_id.
export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [recentlyDeleted, setRecentlyDeleted] = useState([]); // [{ id, email }]

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const body = await getUsers();
      setUsers(body.data);
    } catch (err) {
      if (isNotFound(err))
        setUsers([]); // "No active user(s) found."
      else setError(getErrorMessage(err, "Could not load users."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleDelete = async (target) => {
    const confirmed = window.confirm(
      `Soft-delete ${target.email}? They will not be able to log in until restored.`
    );
    if (!confirmed) return;

    setDeletingId(target._id);
    try {
      const body = await deleteUser(target._id);
      toast.success(body.message);
      // Remove the user from the list and remember the ID for restoring.
      setUsers((previous) => previous.filter((u) => u._id !== target._id));
      setRecentlyDeleted((previous) => [
        { id: target._id, email: target.email },
        ...previous,
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the user."));
    } finally {
      setDeletingId(null);
    }
  };

  const visibleUsers = roleFilter
    ? users.filter((u) => u.role === roleFilter)
    : users;

  return (
    <div>
      <PageHeader title="Users" subtitle={`${users.length} active account(s)`}>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className={`${INPUT_CLASS} w-44`}
        >
          <option value="">All roles</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </PageHeader>

      {recentlyDeleted.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p className="font-semibold text-amber-800">Deleted in this session</p>
          <ul className="mt-2 space-y-1">
            {recentlyDeleted.map((item) => (
              <li key={item.id}>
                {item.email} —{" "}
                <Link
                  to={`/admin/deleted-users?userId=${item.id}`}
                  className="font-semibold text-amber-900 underline"
                >
                  view / restore
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {loading && <Spinner label="Loading users..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadUsers} />}
      {!loading && !error && visibleUsers.length === 0 && (
        <EmptyState
          title="No users found"
          message="No active accounts match this filter."
        />
      )}

      {!loading && !error && visibleUsers.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((u) => {
                const isMe = u._id === currentUser.userId;
                return (
                  <tr key={u._id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{ROLE_LABELS[u.role]}</td>
                    <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                    <td className="space-x-3 px-4 py-3 text-right">
                      <Link
                        to={`/admin/users/${u._id}`}
                        className="font-semibold text-emerald-700"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        disabled={isMe || deletingId === u._id}
                        title={isMe ? "You cannot delete your own account" : ""}
                        onClick={() => handleDelete(u)}
                        className="font-semibold text-red-600 disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        {deletingId === u._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
