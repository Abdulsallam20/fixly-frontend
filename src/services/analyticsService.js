import api from "./api";

// GET /api/v1/analytics/users-by-role
export const getUsersByRole = async () => {
  const response = await api.get("/analytics/users-by-role");
  return response.data;
};

// GET /api/v1/analytics/booking-stats
export const getBookingStats = async () => {
  const response = await api.get("/analytics/booking-stats");
  return response.data;
};
