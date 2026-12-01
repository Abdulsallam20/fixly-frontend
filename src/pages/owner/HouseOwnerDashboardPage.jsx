import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import useAuth from "../../hooks/useAuth";
import { getAllBookings } from "../../services/bookingService";
import { BUTTON_CLASS } from "../../utils/constants";
import { getErrorMessage, isNotFound } from "../../utils/errors";

export default function HouseOwnerDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch once when the dashboard mounts (empty dependency array).
  useEffect(() => {
    const load = async () => {
      try {
        const body = await getAllBookings();
        setBookings(body.data);
      } catch (err) {
        if (!isNotFound(err)) setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const countByStatus = (status) =>
    bookings.filter((b) => b.status === status).length;

  const stats = [
    { label: "Total bookings", value: bookings.length },
    { label: "Pending", value: countByStatus("pending") },
    { label: "Accepted", value: countByStatus("accepted") },
    { label: "Rejected", value: countByStatus("rejected") },
  ];

  return (
    <div>
      <PageHeader
        title="Homeowner dashboard"
        subtitle={`Welcome back, ${user.email}`}
      >
        <Link to="/artisans" className={BUTTON_CLASS}>
          Book an artisan
        </Link>
      </PageHeader>

      {loading ? (
        <Spinner label="Loading your summary..." />
      ) : (
        <>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>
          <Link
            to="/bookings"
            className="mt-6 inline-block text-sm font-semibold text-emerald-700"
          >
            View all my bookings →
          </Link>
        </>
      )}
    </div>
  );
}
