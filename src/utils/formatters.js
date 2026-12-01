// Prices are stored as plain numbers. Fixly operates in Nigeria
// (the backend uses the +01:00 West Africa Time offset), so we show Naira.
export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "—";

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

// The profile "rating" field is an array of numbers (1-5).
export const averageRating = (ratings = []) => {
  if (ratings.length === 0) return null;
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return (total / ratings.length).toFixed(1);
};

export const fullName = (person) =>
  person ? `${person.firstName} ${person.lastName}` : "Unknown user";

// Today's date as YYYY-MM-DD in the user's local time (for <input type="date" min>).
export const todayISO = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};
