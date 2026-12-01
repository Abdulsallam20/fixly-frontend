// Roles that exist in the backend User model.
export const ROLE_LABELS = {
  house_owner: "Homeowner",
  artisan: "Artisan",
  admin: "Administrator",
};

// Roles a visitor may choose on the public registration form.
export const REGISTER_ROLES = [
  { value: "house_owner", label: "I am a homeowner looking for artisans" },
  { value: "artisan", label: "I am an artisan offering services" },
];

// Where each role lands after logging in.
export const DASHBOARD_BY_ROLE = {
  house_owner: "/owner/dashboard",
  artisan: "/artisan/dashboard",
  admin: "/admin",
};

// Must match the enum in models/artisanProfile.js exactly (case-sensitive).
export const PROFESSIONS = [
  "Carpenter",
  "Plumber",
  "Welder",
  "Brick Layer",
  "Electrician",
  "Auto Mechanic",
  "Painter",
  "Others",
];

// Booking statuses from models/booking.js.
export const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "completed",
];

// Same rule as registerValidationSchema in validation/auth.js:
// 10-100 characters, at least one lowercase, one uppercase and one digit.
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{10,100}$/;

// Same limits as middleware/multer.js.
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// resendOtp.js refuses a new OTP within 60 seconds of the last one.
export const OTP_RESEND_COOLDOWN = 60;

// Shared Tailwind classes for form inputs.
export const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200";

export const BUTTON_CLASS =
  "inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60";
