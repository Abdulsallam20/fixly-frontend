import { Link } from "react-router-dom";
import { averageRating, formatPrice, fullName } from "../utils/formatters";

// artisan = one item from GET /artisan/profiles: { artisanProfile, personalInfo }
export default function ArtisanCard({ artisan }) {
  const { artisanProfile: profile, personalInfo } = artisan;
  const rating = averageRating(profile.rating);

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <img
          src={profile.profile_picture}
          alt={fullName(personalInfo)}
          className="h-16 w-16 rounded-full border border-slate-200 object-cover"
        />
        <div>
          <h3 className="font-semibold text-slate-900">{fullName(personalInfo)}</h3>
          <p className="text-sm text-emerald-700">{profile.profession}</p>
          <p className="text-xs text-slate-500">
            {rating ? `★ ${rating} (${profile.rating.length})` : "No ratings yet"}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 text-sm text-slate-600">
        {profile.professional_headline}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
        <div>
          <dt>Experience</dt>
          <dd className="font-semibold text-slate-800">
            {profile.experience_years} yrs
          </dd>
        </div>
        <div>
          <dt>Starting price</dt>
          <dd className="font-semibold text-slate-800">
            {formatPrice(profile.starting_price)}
          </dd>
        </div>
      </dl>

      <Link
        to={`/artisans/${profile._id}`}
        className="mt-5 rounded-lg border border-emerald-600 px-4 py-2 text-center text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
      >
        View profile
      </Link>
    </article>
  );
}
