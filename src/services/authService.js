import api from "./api";

// The backend stores emails in lowercase. verifyOtp.js does NOT
// lowercase the email it receives, so we always normalise it here.
export const normalizeEmail = (email) => email.trim().toLowerCase();

// POST /api/v1/auth/register
export const registerUser = async ({
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
  role,
}) => {
  const response = await api.post("/auth/register", {
    firstName,
    lastName,
    email: normalizeEmail(email),
    password,
    confirmPassword,
    role,
  });
  return response.data;
};

// POST /api/v1/auth/login  (step 1 of 2: sends an OTP by email)
export const loginUser = async ({ email, password }) => {
  const response = await api.post("/auth/login", {
    email: normalizeEmail(email),
    password,
  });
  return response.data;
};

// POST /api/v1/auth/verify-otp  (step 2 of 2: returns accessToken)
export const verifyOtp = async ({ email, otp }) => {
  const response = await api.post("/auth/verify-otp", {
    email: normalizeEmail(email),
    otp: otp.trim(),
  });
  return response.data;
};

// POST /api/v1/auth/resend-otp
export const resendOtp = async (email) => {
  const response = await api.post("/auth/resend-otp", {
    email: normalizeEmail(email),
  });
  return response.data;
};
