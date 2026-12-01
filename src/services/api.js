import axios from "axios";
import { getToken, removeToken } from "../utils/storage";

// Custom browser event the AuthContext listens for.
export const SESSION_EXPIRED_EVENT = "fixly:session-expired";

// One pre-configured Axios instance for the whole app.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  headers: { Accept: "application/json" },
  timeout: 20000, // 20 seconds: login sends an email, which can be slow.
});

// REQUEST INTERCEPTOR: runs before every request leaves the browser.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    // Format required by middleware/authentication.js: "Bearer <token>"
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// RESPONSE INTERCEPTOR: runs after every response comes back.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    const status = error.response?.status;
    const backendError = String(error.response?.data?.error || "");

    // The backend reports token problems in two ways:
    //  - 401 when the header is missing or the user was deleted
    //  - 500 with error "jwt expired" / "invalid signature" / "jwt malformed"
    //    because authentication.js sends every jwt.verify() failure to its catch block.
    const tokenProblem =
      status === 401 || (status === 500 && /jwt|token|signature/i.test(backendError));

    if (sentToken && tokenProblem) {
      removeToken();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    return Promise.reject(error);
  }
);

export default api;
