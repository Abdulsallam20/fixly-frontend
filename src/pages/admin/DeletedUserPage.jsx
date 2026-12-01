import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import { getDeletedUser, restoreUser } from "../../services/adminService";
import { BUTTON_CLASS, INPUT_CLASS, ROLE_LABELS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { formatDateTime } from "../../utils/formatters";

// Integrates GET /admin/deletedUser/:user_id and PATCH /admin/restoreUser/:user_id.
// The backend has no "list deleted users" endpoint, so the admin looks up one ID.
export default function DeletedUserPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get("userId") || "";

  const [userId, setUserId] = useState(initialId);
  const [result, setResult] = useState(null); // { user, profile }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(false);

  const lookup = useCallback(async (idToFind) => {
    if (!idToFind.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const body = await getDeletedUser(idToFind.trim());
      setResult(body.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not find that deleted user."));
    } finally {
      setLoading(false);
    }
  }, []);

  // If we arrived with ?userId=..., search immediately.
  useEffect(() => {
    if (initialId) lookup(initialId);
  }, [initialId, lookup]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const id = userId.trim();
    if (id === initialId) {
      lookup(id); // same ID as in the URL: the effect will not re-run, so search now
    } else {
      setSearchParams({ userId: id }); // keeps the URL shareable; the effect searches
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const body = await restoreUser(result.user._id);
      toast.success(body.message);
      setResult(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not restore the user."));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Deleted users"
        subtitle="Look up a soft-deleted account by its user ID and restore it."
      />

      <form onSubmit={handleSubmit} className="mb-6 flex gap-3">
        <input
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="User ID, e.g. 6743f0c2a1b2c3d4e5f60718"
          className={INPUT_CLASS}
        />
        <button type="submit" disabled={loading} className={BUTTON_CLASS}>
          {loading ? "Searching..." : "Find"}
        </button>
      </form>

      {error && <ErrorMessage message={error} />}

      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">
            {result.user.firstName} {result.user.lastName}
          </h2>
          <p className="text-sm text-slate-500">
            {result.user.email} · {ROLE_LABELS[result.user.role]} · deleted (last
            updated {formatDateTime(result.user.updatedAt)})
          </p>
          <p className="mt-3 text-sm">
            {result.profile
              ? `Deleted artisan profile: ${result.profile.profession} — ${result.profile.professional_headline}`
              : "No deleted artisan profile is linked to this user."}
          </p>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={handleRestore}
              disabled={restoring}
              className={BUTTON_CLASS}
            >
              {restoring ? "Restoring..." : "Restore user"}
            </button>
            <Link
              to={`/admin/users/${result.user._id}`}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100"
            >
              View details
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
