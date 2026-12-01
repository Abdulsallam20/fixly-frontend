import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import FormField from "../../components/FormField";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useArtisanProfiles from "../../hooks/useArtisanProfiles";
import { createBooking } from "../../services/bookingService";
import { BUTTON_CLASS, INPUT_CLASS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { formatPrice, fullName, todayISO } from "../../utils/formatters";

// Same calculation as createBooking.js: date + time in West Africa Time (+01:00).
const toBookingDate = (date, time) => new Date(`${date}T${time}:00+01:00`);

const validate = (form) => {
  const errors = {};
  if (!form.service.trim())
    errors.service = "Tell the artisan what service you need.";
  if (!form.description.trim()) errors.description = "Describe the job.";
  if (!form.location.trim()) errors.location = "Enter the job address.";
  if (!form.booking_date) errors.booking_date = "Choose a date.";
  if (!form.booking_time) errors.booking_time = "Choose a time.";
  if (form.booking_date && form.booking_time) {
    const selected = toBookingDate(form.booking_date, form.booking_time);
    if (Number.isNaN(selected.getTime()) || selected.getTime() <= Date.now()) {
      errors.booking_time = "The booking must be in the future.";
    }
  }
  if (
    form.price === "" ||
    Number(form.price) < 0 ||
    !Number.isFinite(Number(form.price))
  ) {
    errors.price = "Enter a valid price (0 or more).";
  }
  return errors;
};

// The form lives in its own component so it can use the artisan's
// starting price as the initial value of the price field.
function BookingForm({ artisan }) {
  const navigate = useNavigate();
  const { artisanProfile: profile, personalInfo } = artisan;

  const [form, setForm] = useState({
    service: profile.profession,
    description: "",
    booking_date: "",
    booking_time: "",
    location: "",
    price: String(profile.starting_price),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const body = await createBooking({
        artisan_id: profile._id, // the PROFILE id, not the artisan's user id
        service: form.service.trim(),
        description: form.description.trim(),
        booking_date: form.booking_date, // "YYYY-MM-DD"
        booking_time: form.booking_time, // "HH:MM" (24-hour)
        location: form.location.trim(),
        price: Number(form.price),
      });
      toast.success(body.message); // "Booking created successfully."
      navigate("/bookings");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create the booking."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={`Book ${fullName(personalInfo)}`}
        subtitle={`${profile.profession} · from ${formatPrice(profile.starting_price)}`}
      />
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <FormField label="Service" htmlFor="service" error={errors.service}>
          <input
            id="service"
            name="service"
            value={form.service}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField
          label="Job description"
          htmlFor="description"
          error={errors.description}
        >
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className={INPUT_CLASS}
            placeholder="e.g. Kitchen sink is leaking under the cabinet."
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date" htmlFor="booking_date" error={errors.booking_date}>
            <input
              id="booking_date"
              name="booking_date"
              type="date"
              min={todayISO()}
              value={form.booking_date}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Time" htmlFor="booking_time" error={errors.booking_time}>
            <input
              id="booking_time"
              name="booking_time"
              type="time"
              value={form.booking_time}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        <FormField label="Job address" htmlFor="location" error={errors.location}>
          <input
            id="location"
            name="location"
            value={form.location}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Offered price (₦)" htmlFor="price" error={errors.price}>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <button type="submit" disabled={submitting} className={BUTTON_CLASS}>
          {submitting ? "Sending request..." : "Send booking request"}
        </button>
      </form>
    </div>
  );
}

// Integrates POST /api/v1/bookings/create-booking (house_owner only).
export default function CreateBookingPage() {
  const { profileId } = useParams();
  const { artisans, loading, error, refetch } = useArtisanProfiles();

  if (loading) return <Spinner label="Loading artisan..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  const artisan = artisans.find((item) => item.artisanProfile._id === profileId);
  if (!artisan) {
    return (
      <EmptyState
        title="Artisan not available"
        message="You can only book artisans with an active profile."
        action={
          <Link to="/artisans" className={BUTTON_CLASS}>
            Browse artisans
          </Link>
        }
      />
    );
  }

  return <BookingForm artisan={artisan} />;
}
