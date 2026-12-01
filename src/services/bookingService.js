import api from "./api";

// POST /api/v1/bookings/create-booking  (house_owner)
export const createBooking = async (bookingDetails) => {
  const response = await api.post("/bookings/create-booking", bookingDetails);
  return response.data;
};

// GET /api/v1/bookings/get-all-bookings  (house_owner, artisan, admin)
// The shape of data[] depends on the role of the logged-in user.
export const getAllBookings = async () => {
  const response = await api.get("/bookings/get-all-bookings");
  return response.data;
};

// PATCH /api/v1/bookings/update-booking-status/:id  (artisan)
// body: { status: "accepted" | "rejected", duration_minutes }
export const updateBookingStatus = async (bookingId, statusUpdate) => {
  const response = await api.patch(
    `/bookings/update-booking-status/${bookingId}`,
    statusUpdate
  );
  return response.data;
};
