import { useState } from "react";
import { toast } from "react-toastify";
import FormField from "../../components/FormField";
import PageHeader from "../../components/PageHeader";
import useAuth from "../../hooks/useAuth";
import { normalizeEmail } from "../../services/authService";
import { updateUserAccount } from "../../services/userService";
import { BUTTON_CLASS, INPUT_CLASS, ROLE_LABELS } from "../../utils/constants";
import { getErrorMessage } from "../../utils/errors";

// Integrates PUT /api/v1/auth/users/:id
// We deliberately do NOT send "password" or "role" — see Chapter 6.
export default function AccountSettingsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: user.email,
  });
  const [saving, setSaving] = useState(false);
  const [savedUser, setSavedUser] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Build an object that contains ONLY the fields the user filled in.
    const updates = {};
    if (form.firstName.trim()) updates.firstName = form.firstName.trim();
    if (form.lastName.trim()) updates.lastName = form.lastName.trim();
    if (form.email.trim() && normalizeEmail(form.email) !== user.email) {
      updates.email = normalizeEmail(form.email);
    }

    if (Object.keys(updates).length === 0) {
      toast.info("Change at least one field before saving.");
      return;
    }

    setSaving(true);
    try {
      const body = await updateUserAccount(user.userId, updates);
      // body.data is the full user document. It includes the hashed
      // password, so we copy only the safe fields into state.
      const { firstName, lastName, email, role } = body.data;
      setSavedUser({ firstName, lastName, email, role });
      toast.success(body.message);
      if (updates.email) {
        toast.info(`Use ${updates.email} the next time you log in.`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update your account."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Account settings"
        subtitle={`Signed in as ${user.email} · ${ROLE_LABELS[user.role]}`}
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <p className="text-sm text-slate-500">
          Leave a field empty to keep its current value.
        </p>
        <FormField label="First name" htmlFor="firstName">
          <input
            id="firstName"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Last name" htmlFor="lastName">
          <input
            id="lastName"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField
          label="Email"
          htmlFor="email"
          hint="Changing this changes the email you log in with."
        >
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className={INPUT_CLASS}
          />
        </FormField>
        <button type="submit" disabled={saving} className={BUTTON_CLASS}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>

      {savedUser && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <p className="font-semibold text-emerald-800">Saved details</p>
          <p>
            {savedUser.firstName} {savedUser.lastName} · {savedUser.email} ·{" "}
            {ROLE_LABELS[savedUser.role]}
          </p>
        </div>
      )}
    </div>
  );
}
