import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useAuth from "../../hooks/useAuth";
import { deleteUser, getUserById } from "../../services/adminService";
import { ROLE_LABELS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { formatPrice } from "../../utils/formatters";

// Integrates GET /admin/user/:id (and DELETE /admin/user/:user_id).
export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadUser = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const body = await getUserById(id);
      setDetails(body.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this user."));
    } finally {
      setLoading(false);
    }
  }, [id]); // re-run when the :id in the URL changes

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleDelete = async () => {
    if (!window.confirm(`Soft-delete ${details.email}?`)) return;
    setDeleting(true);
    try {
      const body = await deleteUser(id);
      toast.success(body.message);
      navigate(`/admin/deleted-users?userId=${id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete the user."));
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading user..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadUser} />;

  // NOTE: this endpoint returns "firstname"/"lastname" in lowercase.
  const profile = details.artisanProfile;
  const hasProfile = profile && typeof profile === "object";

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={`${details.firstname} ${details.lastname}`}
        subtitle={details.email}
      >
        <Link
          to="/admin/users"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
        >
          Back
        </Link>
        {id !== currentUser.userId && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete user"}
          </button>
        )}
      </PageHeader>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">User ID</dt>
            <dd className="break-all font-mono text-xs">{id}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Role</dt>
            <dd className="font-semibold">{ROLE_LABELS[details.role]}</dd>
          </div>
        </dl>

        <h2 className="mt-6 font-semibold">Artisan profile</h2>
        {details.role !== "artisan" && (
          <p className="text-sm text-slate-500">{details.artisanProfile}</p>
        )}
        {details.role === "artisan" && !hasProfile && (
          <p className="text-sm text-slate-500">
            This artisan has not created a profile yet.
          </p>
        )}
        {hasProfile && (
          <div className="mt-3 flex gap-4 text-sm">
            <img
              src={profile.profile_picture}
              alt="Artisan"
              className="h-16 w-16 rounded-full border object-cover"
            />
            <div>
              <p className="font-semibold">
                {profile.profession} — {profile.professional_headline}
              </p>
              <p>
                {profile.experience_years} years · from{" "}
                {formatPrice(profile.starting_price)}
              </p>
              <p>
                {profile.phone_number} · {profile.office_address}
              </p>
              <p className="text-xs text-slate-400">
                Profile ID: {profile._id} {profile.isDeleted && "(deleted)"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
