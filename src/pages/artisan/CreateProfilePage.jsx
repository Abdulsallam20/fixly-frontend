import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState";
import FormField from "../../components/FormField";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useMyArtisanProfile from "../../hooks/useMyArtisanProfile";
import { createArtisanProfile } from "../../services/artisanService";
import {
  ALLOWED_IMAGE_TYPES,
  BUTTON_CLASS,
  INPUT_CLASS,
  MAX_IMAGE_SIZE,
  PROFESSIONS,
} from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

const initialForm = {
  professional_headline: "",
  profession: "",
  experience_years: "",
  phone_number: "",
  starting_price: "",
  residential_address: "",
  office_address: "",
};

// Mirrors profileValidationSchema: every text field is required.
const validate = (form) => {
  const errors = {};
  Object.entries(form).forEach(([field, value]) => {
    if (String(value).trim() === "") errors[field] = "This field is required.";
  });
  if (form.experience_years !== "" && Number(form.experience_years) < 0) {
    errors.experience_years = "Experience cannot be negative.";
  }
  if (form.starting_price !== "" && Number(form.starting_price) < 0) {
    errors.starting_price = "Price cannot be negative.";
  }
  return errors;
};

// Integrates POST /api/v1/artisan/profile (multipart/form-data).
export default function CreateProfilePage() {
  const navigate = useNavigate();
  const { myArtisan, loading } = useMyArtisanProfile();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Free the temporary preview URL when it changes or the page closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (loading) return <Spinner label="Checking your profile..." />;

  // The backend returns 409 if a profile already exists. Avoid the request.
  if (myArtisan) {
    return (
      <EmptyState
        title="You already have a profile"
        message="Each artisan account can only have one profile."
        action={
          <Link to="/artisan/profile/edit" className={BUTTON_CLASS}>
            Edit my profile
          </Link>
        }
      />
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check the same rules as middleware/multer.js BEFORE uploading.
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("The image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Build multipart/form-data. Field names must match the backend exactly.
    const formData = new FormData();
    Object.entries(form).forEach(([field, value]) => {
      formData.append(field, String(value).trim());
    });
    if (imageFile) {
      formData.append("profile_picture", imageFile); // upload.single("profile_picture")
    }

    setSubmitting(true);
    try {
      const body = await createArtisanProfile(formData);
      toast.success(body.message); // "Profile created successfully."
      navigate("/artisan/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create your profile."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Create your artisan profile"
        subtitle="This is what homeowners will see."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <img
            src={
              previewUrl || "https://cdn-icons-png.flaticon.com/128/2202/2202112.png"
            }
            alt="Profile preview"
            className="h-20 w-20 rounded-full border object-cover"
          />
          <FormField
            label="Profile picture (optional)"
            htmlFor="profile_picture"
            hint="JPG, PNG or WEBP, up to 5 MB."
          >
            <input
              id="profile_picture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="text-sm"
            />
          </FormField>
        </div>

        <FormField
          label="Professional headline"
          htmlFor="professional_headline"
          error={errors.professional_headline}
        >
          <input
            id="professional_headline"
            name="professional_headline"
            value={form.professional_headline}
            onChange={handleChange}
            className={INPUT_CLASS}
            placeholder="e.g. Certified plumber with 24/7 emergency service"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Profession"
            htmlFor="profession"
            error={errors.profession}
          >
            <select
              id="profession"
              name="profession"
              value={form.profession}
              onChange={handleChange}
              className={INPUT_CLASS}
            >
              <option value="">Select a profession</option>
              {PROFESSIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label="Years of experience"
            htmlFor="experience_years"
            error={errors.experience_years}
          >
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
          <FormField
            label="Phone number"
            htmlFor="phone_number"
            error={errors.phone_number}
          >
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              value={form.phone_number}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField
            label="Starting price (₦)"
            htmlFor="starting_price"
            error={errors.starting_price}
          >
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

        <FormField
          label="Residential address"
          htmlFor="residential_address"
          error={errors.residential_address}
        >
          <input
            id="residential_address"
            name="residential_address"
            value={form.residential_address}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField
          label="Office / workshop address"
          htmlFor="office_address"
          error={errors.office_address}
        >
          <input
            id="office_address"
            name="office_address"
            value={form.office_address}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>

        <button type="submit" disabled={submitting} className={BUTTON_CLASS}>
          {submitting ? "Uploading..." : "Create profile"}
        </button>
      </form>
    </div>
  );
}
