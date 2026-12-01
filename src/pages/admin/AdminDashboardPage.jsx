import { useCallback, useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import { getBookingStats, getUsersByRole } from "../../services/analyticsService";
import { ROLE_LABELS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

// Integrates GET /analytics/users-by-role and GET /analytics/booking-stats.
export default function AdminDashboardPage() {
  const [usersByRole, setUsersByRole] = useState([]); // [{ role, total }]
  const [bookingStats, setBookingStats] = useState({
    totalBookings: 0,
    bookingStats: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Run both requests at the same time and wait for both.
      const [usersBody, bookingsBody] = await Promise.all([
        getUsersByRole(),
        getBookingStats(),
      ]);
      setUsersByRole(usersBody.data);
      setBookingStats(bookingsBody.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load analytics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) return <Spinner label="Loading analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadAnalytics} />;

  const totalUsers = usersByRole.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-8">
      <PageHeader title="Admin analytics" subtitle="Platform overview">
        <button
          type="button"
          onClick={loadAnalytics}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
        >
          Refresh
        </button>
      </PageHeader>

      <section>
        <h2 className="mb-3 font-semibold">Users by role ({totalUsers} total)</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {usersByRole.map((item) => (
            <div
              key={item.role}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {ROLE_LABELS[item.role] || item.role}
              </p>
              <p className="mt-1 text-3xl font-bold">{item.total}</p>
              <div className="mt-3 h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-emerald-500"
                  style={{
                    width: `${totalUsers ? (item.total / totalUsers) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">
          Bookings ({bookingStats.totalBookings} total)
        </h2>
        {bookingStats.bookingStats.length === 0 ? (
          <p className="text-sm text-slate-500">No bookings have been made yet.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Bookings</th>
                </tr>
              </thead>
              <tbody>
                {bookingStats.bookingStats.map((item) => (
                  <tr key={item.status} className="border-t border-slate-100">
                    <td className="px-4 py-2">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-2 font-semibold">{item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
