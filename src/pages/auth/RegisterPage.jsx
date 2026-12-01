import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormField from "../../components/FormField";
import { registerUser } from "../../services/authService";
import {
  BUTTON_CLASS,
  INPUT_CLASS,
  PASSWORD_PATTERN,
  REGISTER_ROLES,
} from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "house_owner",
};

// Mirrors registerValidationSchema (validation/auth.js) so users get
// instant feedback. The backend still validates again — never skip that.
const validate = (form) => {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = "First name is required.";
  if (!form.lastName.trim()) errors.lastName = "Last name is required.";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!PASSWORD_PATTERN.test(form.password)) {
    errors.password =
      "Use 10-100 characters with at least one uppercase letter, one lowercase letter and one number.";
  }
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // One change handler for every input: uses the input's "name" attribute.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); // stop the browser from reloading the page

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const body = await registerUser({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      });
      toast.success(`${body.message}. Please log in.`);
      navigate("/login", { state: { email: body.data.email } });
    } catch (error) {
      // 400 (Joi validation), 409 (email exists) or 500.
      toast.error(getErrorMessage(error, "Registration failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold">Create your Fixly account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-emerald-700">
          Log in
        </Link>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="First name" htmlFor="firstName" error={errors.firstName}>
            <input
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Last name" htmlFor="lastName" error={errors.lastName}>
            <input
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <FormField label="Email" htmlFor="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password}
          hint="At least 10 characters, with uppercase, lowercase and a number."
        >
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField
          label="Confirm password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword}
        >
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-700">Account type</legend>
          {REGISTER_ROLES.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={form.role === option.value}
                onChange={handleChange}
              />
              {option.label}
            </label>
          ))}
        </fieldset>

        <button
          type="submit"
          disabled={submitting}
          className={`${BUTTON_CLASS} w-full`}
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </div>
  );
}
