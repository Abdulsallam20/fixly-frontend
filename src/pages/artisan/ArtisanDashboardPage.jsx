import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useMyArtisanProfile from "../../hooks/useMyArtisanProfile";
import { BUTTON_CLASS } from "../../utils/constants";
import { averageRating, formatPrice } from "../../utils/formatters";

export default function ArtisanDashboardPage() {
  const { myArtisan, loading, error, refetch } = useMyArtisanProfile();

  if (loading) return <Spinner label="Loading your profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  // Conditional rendering: no profile yet → invite the artisan to create one.
  if (!myArtisan) {
    return (
      <EmptyState
        title="You don't have an artisan profile yet"
        message="Homeowners can only find and book you after you create one."
        action={
          <Link to="/artisan/profile/create" className={BUTTON_CLASS}>
            Create my profile
          </Link>
        }
      />
    );
  }

  const profile = myArtisan.artisanProfile;
  const rating = averageRating(profile.rating);

  return (
    <div>
      <PageHeader
        title="Artisan dashboard"
        subtitle="Manage your profile and job requests."
      >
        <Link
          to="/artisan/profile/edit"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
        >
          Edit profile
        </Link>
        <Link to="/bookings" className={BUTTON_CLASS}>
          View job requests
        </Link>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <img
          src={profile.profile_picture}
          alt="Profile"
          className="h-24 w-24 rounded-full border object-cover"
        />
        <div className="flex-1">
          <p className="text-lg font-semibold">{profile.professional_headline}</p>
          <p className="text-emerald-700">{profile.profession}</p>
          <p className="mt-1 text-sm text-slate-500">
            {profile.experience_years} years · from{" "}
            {formatPrice(profile.starting_price)} ·{" "}
            {rating ? `★ ${rating}` : "No ratings yet"}
          </p>
          <p className="mt-1 text-xs text-slate-400">Profile ID: {profile._id}</p>
        </div>
        <Link
          to={`/artisans/${profile._id}`}
          className="text-sm font-semibold text-emerald-700"
        >
          See public profile →
        </Link>
      </div>
    </div>
  );
}
