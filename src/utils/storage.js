// Keys used to save data in the browser.
const TOKEN_KEY = "fixly_token";
const PENDING_EMAIL_KEY = "fixly_pending_email";

// ---- Access token (JWT) ----
// localStorage keeps the token even after the browser is closed,
// so the user stays logged in until the token expires.
export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);

export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// ---- Pending email (used between /login and /verify-otp) ----
// sessionStorage is cleared when the tab is closed. We only need the
// email for the few minutes between logging in and entering the OTP.
export const getPendingEmail = () => sessionStorage.getItem(PENDING_EMAIL_KEY);

export const setPendingEmail = (email) =>
  sessionStorage.setItem(PENDING_EMAIL_KEY, email);

export const removePendingEmail = () => sessionStorage.removeItem(PENDING_EMAIL_KEY);
