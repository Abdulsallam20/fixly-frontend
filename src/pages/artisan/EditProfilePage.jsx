import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import FormField from "../../components/FormField";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useMyArtisanProfile from "../../hooks/useMyArtisanProfile";
import { updateArtisanProfile } from "../../services/artisanService";
import { BUTTON_CLASS, INPUT_CLASS, PROFESSIONS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

// Receives the current profile and uses it as the form's starting values.
function EditProfileForm({ profile }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    professional_headline: profile.professional_headline,
    profession: profile.profession,
    experience_years: String(profile.experience_years),
    phone_number: profile.phone_number,
    starting_price: String(profile.starting_price),
    residential_address: profile.residential_address,
    office_address: profile.office_address,
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (Object.values(form).some((value) => String(value).trim() === "")) {
      toast.error("Fields cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      // JSON body. This route has no Multer middleware, so FormData would not be read.
      const body = await updateArtisanProfile(profile._id, {
        professional_headline: form.professional_headline.trim(),
        profession: form.profession,
        experience_years: Number(form.experience_years),
        phone_number: form.phone_number.trim(),
        starting_price: Number(form.starting_price),
        residential_address: form.residential_address.trim(),
        office_address: form.office_address.trim(),
      });
      toast.success(body.message); // "Artisan profile updated successfully."
      navigate("/artisan/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        <img
          src={profile.profile_picture}
          alt="Current profile"
          className="h-14 w-14 rounded-full border object-cover"
        />
        The profile picture cannot be changed yet: the backend update route does not
        accept file uploads.
      </div>

      <FormField label="Professional headline" htmlFor="professional_headline">
        <input
          id="professional_headline"
          name="professional_headline"
          value={form.professional_headline}
          onChange={handleChange}
          className={INPUT_CLASS}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Profession" htmlFor="profession">
          <select
            id="profession"
            name="profession"
            value={form.profession}
            onChange={handleChange}
            className={INPUT_CLASS}
          >
            {PROFESSIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Years of experience" htmlFor="experience_years">
          <input
            id="experience_years"
            name="experience_years"
            type="number"
            min="0"
            value={form.experience_years}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Phone number" htmlFor="phone_number">
          <input
            id="phone_number"
            name="phone_number"
            value={form.phone_number}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Starting price (₦)" htmlFor="starting_price">
          <input
            id="starting_price"
            name="starting_price"
            type="number"
            min="0"
            value={form.starting_price}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>
      <FormField label="Residential address" htmlFor="residential_address">
        <input
          id="residential_address"
          name="residential_address"
          value={form.residential_address}
          onChange={handleChange}
          className={INPUT_CLASS}
        />
      </FormField>
      <FormField label="Office / workshop address" htmlFor="office_address">
        <input
          id="office_address"
          name="office_address"
          value={form.office_address}
          onChange={handleChange}
          className={INPUT_CLASS}
        />
      </FormField>
      <button type="submit" disabled={saving} className={BUTTON_CLASS}>
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

// Integrates PUT /api/v1/artisan/profile/:id
export default function EditProfilePage() {
  const { myArtisan, loading, error, refetch } = useMyArtisanProfile();

  if (loading) return <Spinner label="Loading your profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  if (!myArtisan) {
    return (
      <EmptyState
        title="No profile to edit"
        message="Create your artisan profile first."
        action={
          <Link to="/artisan/profile/create" className={BUTTON_CLASS}>
            Create profile
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit your profile" />
      <EditProfileForm profile={myArtisan.artisanProfile} />
    </div>
  );
}
