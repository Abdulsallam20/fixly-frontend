import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormField from "../../components/FormField";
import useAuth from "../../hooks/useAuth";
import { resendOtp, verifyOtp } from "../../services/authService";
import {
  BUTTON_CLASS,
  INPUT_CLASS,
  OTP_RESEND_COOLDOWN,
} from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";
import { getPendingEmail, removePendingEmail } from "../../utils/storage";
export default function VerifyOtpPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Read the pending email ONCE. login() later removes it from sessionStorage,
  // and we must not lose it (and redirect to /login) before navigating away.
  const [email] = useState(getPendingEmail);
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  // The login request just sent an OTP, so the resend button starts locked.
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_COOLDOWN);

  // Count down one second at a time until secondsLeft reaches 0.
  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  // Nobody to verify (e.g. the user opened /verify-otp directly).
  if (!email) {
    return <Navigate to="/login" replace />;
  }

  const goBackToLogin = (message) => {
    removePendingEmail();
    toast.error(message);
    navigate("/login", { replace: true });
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      toast.error("Enter the 6-digit code from your email.");
      return;
    }

    setVerifying(true);
    try {
      const body = await verifyOtp({ email, otp });
      login(body.accessToken); // save token + set user in AuthContext
      toast.success("Login successful. Welcome to Fixly!");
      const destination = location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (error) {
      const status = error.response?.status;
      if (status === 410) {
        // verifyOtp.js deletes an expired OTP, so resending is impossible.
        goBackToLogin("Your code has expired. Please log in again to get a new one.");
      } else {
        toast.error(getErrorMessage(error, "Verification failed."));
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const body = await resendOtp(email);
      toast.success(body.message);
      setOtp("");
      setSecondsLeft(OTP_RESEND_COOLDOWN);
    } catch (error) {
      const status = error.response?.status;
      const message = getErrorMessage(error, "Could not resend the code.");
      if (status === 429) {
        // "Please wait 37 seconds before requesting another OTP."
        const seconds = Number(message.match(/(\d+) seconds/)?.[1]);
        if (seconds) setSecondsLeft(seconds);
        toast.warn(message);
      } else if (status === 400) {
        goBackToLogin(message); // "No pending OTP request. Please login again."
      } else {
        toast.error(message);
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold">Check your email</h1>
      <p className="mt-1 text-sm text-slate-500">
        We sent a 6-digit code to <strong>{email}</strong>. It expires in 5 minutes.
      </p>

      <form onSubmit={handleVerify} className="mt-6 space-y-4">
        <FormField label="Verification code" htmlFor="otp">
          <input
            id="otp"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
            className={`${INPUT_CLASS} text-center text-2xl tracking-[0.5em]`}
          />
        </FormField>
        <button
          type="submit"
          disabled={verifying}
          className={`${BUTTON_CLASS} w-full`}
        >
          {verifying ? "Verifying..." : "Verify and log in"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Didn&apos;t get the code?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={secondsLeft > 0 || resending}
          className="font-semibold text-emerald-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          {secondsLeft > 0
            ? `Resend in ${secondsLeft}s`
            : resending
              ? "Sending..."
              : "Resend code"}
        </button>
      </div>
    </div>
  );
}
