import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormField from "../../components/FormField";
import useAuth from "../../hooks/useAuth";
import { loginUser, normalizeEmail } from "../../services/authService";
import { BUTTON_CLASS, INPUT_CLASS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { setPendingEmail } from "../../utils/storage";

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // RegisterPage passes the new email; ProtectedRoute passes "from".
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? There is nothing to do here.
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email and password are required.");
      return;
    }

    setSubmitting(true);
    try {
      const body = await loginUser({ email, password });
      // Login does NOT return a token. It emails an OTP. We remember the
      // email so the OTP page knows which account is being verified.
      setPendingEmail(normalizeEmail(email));
      toast.success(body.message);
      navigate("/verify-otp", { state: { from: location.state?.from } });
    } catch (error) {
      // 401 = wrong email/password, 500 = email could not be sent.
      toast.error(getErrorMessage(error, "Login failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">
        New to Fixly?{" "}
        <Link to="/register" className="font-semibold text-emerald-700">
          Create an account
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <FormField label="Email" htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <button
          type="submit"
          disabled={submitting}
          className={`${BUTTON_CLASS} w-full`}
        >
          {submitting ? "Sending OTP..." : "Log in"}
        </button>
      </form>
    </div>
  );
}
