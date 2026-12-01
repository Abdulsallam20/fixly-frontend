import { useState } from "react";
import { toast } from "react-toastify";
import { updateBookingStatus } from "../services/bookingService";
import { INPUT_CLASS } from "../utils/constants";
import { getErrorMessage } from "../utils/errors";
import {
  formatDate,
  formatDateTime,
  formatPrice,
  fullName,
} from "../utils/formatters";
import StatusBadge from "./StatusBadge";

// Displays one booking. Artisans also get Accept / Reject controls
// while the booking is still "pending".
export default function BookingCard({
  booking,
  role,
  artisanName,
  houseOwner,
  onStatusUpdated,
}) {
  const [duration, setDuration] = useState("60");
  const [updating, setUpdating] = useState(false);

  const canRespond = role === "artisan" && booking.status === "pending";

  const handleUpdate = async (status) => {
    // updateBookingStatus.js requires a whole number of minutes >= 1 when accepting.
    if (status === "accepted") {
      const minutes = Number(duration);
      if (!Number.isInteger(minutes) || minutes < 1) {
        toast.error("Enter the job duration in whole minutes (1 or more).");
        return;
      }
    }

    setUpdating(true);
    try {
      const payload =
        status === "accepted"
          ? { status, duration_minutes: Number(duration) }
          : { status };

      const body = await updateBookingStatus(booking._id, payload);
      toast.success(body.message); // "Booking accepted successfully." etc.
      onStatusUpdated(body.data); // body.data is the updated booking
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the booking."));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-900">{booking.service}</h3>
          <p className="text-xs text-slate-400">Booking ID: {booking._id}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <p className="mt-3 text-sm text-slate-600">{booking.description}</p>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-xs text-slate-500">Date &amp; time</dt>
          <dd className="font-medium">
            {formatDate(booking.booking_date)} at {booking.booking_time}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Location</dt>
          <dd className="font-medium">{booking.location}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Agreed price</dt>
          <dd className="font-medium">{formatPrice(booking.price)}</dd>
        </div>

        {artisanName && (
          <div>
            <dt className="text-xs text-slate-500">Artisan</dt>
            <dd className="font-medium">{artisanName}</dd>
          </div>
        )}

        {houseOwner && (
          <div>
            <dt className="text-xs text-slate-500">Customer</dt>
            <dd className="font-medium">
              {fullName(houseOwner)}
              <span className="block text-xs text-slate-500">{houseOwner.email}</span>
            </dd>
          </div>
        )}

        {role === "admin" && (
          <div>
            <dt className="text-xs text-slate-500">Customer user ID</dt>
            <dd className="break-all font-mono text-xs">{booking.user_id}</dd>
          </div>
        )}

        {booking.status === "accepted" && booking.end_time && (
          <div>
            <dt className="text-xs text-slate-500">Duration / ends</dt>
            <dd className="font-medium">
              {booking.duration_minutes} mins · {formatDateTime(booking.end_time)}
            </dd>
          </div>
        )}
      </dl>

      {canRespond && (
        <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
          <label className="text-sm">
            <span className="mb-1 block text-xs text-slate-500">
              Duration (minutes)
            </span>
            <input
              type="number"
              min="1"
              step="1"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className={`${INPUT_CLASS} w-32`}
            />
          </label>
          <button
            type="button"
            disabled={updating}
            onClick={() => handleUpdate("accepted")}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {updating ? "Saving..." : "Accept"}
          </button>
          <button
            type="button"
            disabled={updating}
            onClick={() => handleUpdate("rejected")}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Reject
          </button>
        </div>
      )}
    </article>
  );
}
