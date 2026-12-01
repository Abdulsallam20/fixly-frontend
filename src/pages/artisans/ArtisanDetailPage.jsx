import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Spinner from "../../components/Spinner";
import useArtisanProfiles from "../../hooks/useArtisanProfiles";
import useAuth from "../../hooks/useAuth";
import { BUTTON_CLASS } from "../../utils/constants";
import {
  averageRating,
  formatDate,
  formatPrice,
  fullName,
} from "../../utils/formatters";

// There is no "GET one profile" endpoint, so this page reuses
// GET /artisan/profiles and finds the profile whose _id is in the URL.
export default function ArtisanDetailPage() {
  const { profileId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { artisans, loading, error, refetch } = useArtisanProfiles();

  if (loading) return <Spinner label="Loading profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  const artisan = artisans.find((item) => item.artisanProfile._id === profileId);
  if (!artisan) {
    return (
      <EmptyState
        title="Artisan not found"
        message="This profile does not exist or is no longer active."
        action={
          <Link to="/artisans" className={BUTTON_CLASS}>
            Back to artisans
          </Link>
        }
      />
    );
  }

  const { artisanProfile: profile, personalInfo } = artisan;
  const rating = averageRating(profile.rating);

  // Only homeowners can book (POST /bookings/create-booking allows house_owner only).
  let bookingAction;
  if (!isAuthenticated) {
    bookingAction = (
      <Link
        to="/login"
        state={{ from: { pathname: `/book/${profile._id}` } }}
        className={BUTTON_CLASS}
      >
        Log in to book
      </Link>
    );
  } else if (user.role === "house_owner") {
    bookingAction = (
      <Link to={`/book/${profile._id}`} className={BUTTON_CLASS}>
        Book this artisan
      </Link>
    );
  } else {
    bookingAction = (
      <p className="text-sm text-slate-500">
        Only homeowner accounts can make bookings.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-wrap items-center gap-6">
        <img
          src={profile.profile_picture}
          alt={fullName(personalInfo)}
          className="h-28 w-28 rounded-full border border-slate-200 object-cover"
        />
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{fullName(personalInfo)}</h1>
          <p className="font-medium text-emerald-700">{profile.profession}</p>
          <p className="mt-1 text-sm text-slate-500">
            {rating
              ? `★ ${rating} from ${profile.rating.length} rating(s)`
              : "No ratings yet"}
          </p>
        </div>
        {bookingAction}
      </div>

      <p className="mt-6 text-slate-700">{profile.professional_headline}</p>

      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">Experience</dt>
          <dd className="font-semibold">{profile.experience_years} years</dd>
        </div>
        <div>
          <dt className="text-slate-500">Starting price</dt>
          <dd className="font-semibold">{formatPrice(profile.starting_price)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Phone</dt>
          <dd className="font-semibold">{profile.phone_number}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Email</dt>
          <dd className="font-semibold">{personalInfo?.email}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Office address</dt>
          <dd className="font-semibold">{profile.office_address}</dd>
        </div>
        <div>
          <dt className="text-slate-500">On Fixly since</dt>
          <dd className="font-semibold">{formatDate(profile.createdAt)}</dd>
        </div>
      </dl>
    </div>
  );
}
