import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BookingCard from "../../components/BookingCard";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useArtisanProfiles from "../../hooks/useArtisanProfiles";
import useAuth from "../../hooks/useAuth";
import { getAllBookings } from "../../services/bookingService";
import { BOOKING_STATUSES, BUTTON_CLASS, INPUT_CLASS } from "../../utils/constants";
import { getErrorMessage, isNotFound } from "../../utils/errors";
import { fullName } from "../../utils/formatters";

const TITLES = {
  house_owner: {
    title: "My bookings",
    subtitle: "Track the jobs you have requested.",
  },
  artisan: {
    title: "Job requests",
    subtitle: "Accept or reject bookings from homeowners.",
  },
  admin: { title: "All bookings", subtitle: "Every booking on the platform." },
};

// Integrates GET /bookings/get-all-bookings for all three roles, and
// PATCH /bookings/update-booking-status/:id (through BookingCard) for artisans.
export default function MyBookingsPage() {
  const { user } = useAuth();
  const role = user.role;

  const [rows, setRows] = useState([]); // [{ booking, houseOwner }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsProfile, setNeedsProfile] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");

  // Used to show artisan names instead of raw artisan_id values.
  const { artisans } = useArtisanProfiles();
  const artisanNames = new Map(
    artisans.map((item) => [item.artisanProfile._id, fullName(item.personalInfo)])
  );

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    setNeedsProfile(false);
    try {
      const body = await getAllBookings();
      // Artisans receive [{ booking, house_owner }];
      // homeowners and admins receive [booking]. Normalise both shapes.
      const normalised =
        role === "artisan"
          ? body.data.map((item) => ({
              booking: item.booking,
              houseOwner: item.house_owner,
            }))
          : body.data.map((booking) => ({ booking, houseOwner: null }));
      setRows(normalised);
    } catch (err) {
      if (isNotFound(err)) {
        // 404 = "No bookings found." or (artisans) "Artisan profile not found."
        setRows([]);
        if (getErrorMessage(err).includes("Artisan profile not found")) {
          setNeedsProfile(true);
        }
      } else {
        setError(getErrorMessage(err, "Could not load bookings."));
      }
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // Replace one booking in state after the artisan accepts/rejects it,
  // so the UI updates without downloading the whole list again.
  const handleStatusUpdated = (updatedBooking) => {
    setRows((previous) =>
      previous.map((row) =>
        row.booking._id === updatedBooking._id
          ? { ...row, booking: updatedBooking }
          : row
      )
    );
  };

  const visibleRows = statusFilter
    ? rows.filter((row) => row.booking.status === statusFilter)
    : rows;

  return (
    <div>
      <PageHeader title={TITLES[role].title} subtitle={TITLES[role].subtitle}>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={`${INPUT_CLASS} w-40 capitalize`}
        >
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadBookings}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
        >
          Refresh
        </button>
      </PageHeader>

      {loading && <Spinner label="Loading bookings..." />}

      {!loading && error && <ErrorMessage message={error} onRetry={loadBookings} />}

      {!loading && !error && needsProfile && (
        <EmptyState
          title="Create your artisan profile first"
          message="Homeowners can only book artisans who have a profile."
          action={
            <Link to="/artisan/profile/create" className={BUTTON_CLASS}>
              Create profile
            </Link>
          }
        />
      )}

      {!loading && !error && !needsProfile && visibleRows.length === 0 && (
        <EmptyState
          title="No bookings to show"
          message={
            role === "house_owner"
              ? "When you book an artisan, the request will appear here."
              : "There are no bookings that match this view yet."
          }
          action={
            role === "house_owner" && (
              <Link to="/artisans" className={BUTTON_CLASS}>
                Find an artisan
              </Link>
            )
          }
        />
      )}

      {!loading && !error && visibleRows.length > 0 && (
        <div className="space-y-4">
          {visibleRows.map(({ booking, houseOwner }) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              role={role}
              artisanName={
                role !== "artisan" ? artisanNames.get(booking.artisan_id) : null
              }
              houseOwner={houseOwner}
              onStatusUpdated={handleStatusUpdated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
