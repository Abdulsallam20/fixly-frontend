// Run once from the project root:  node scaffold-pages.mjs
// Creates every page file as a simple placeholder so App.jsx can import
// them all from the start. Existing files are never overwritten.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const pages = [
  "pages/HomePage",
  "pages/NotFoundPage",
  "pages/UnauthorizedPage",
  "pages/auth/RegisterPage",
  "pages/auth/LoginPage",
  "pages/auth/VerifyOtpPage",
  "pages/account/AccountSettingsPage",
  "pages/artisans/ArtisanListPage",
  "pages/artisans/ArtisanDetailPage",
  "pages/bookings/CreateBookingPage",
  "pages/bookings/MyBookingsPage",
  "pages/owner/HouseOwnerDashboardPage",
  "pages/artisan/ArtisanDashboardPage",
  "pages/artisan/CreateProfilePage",
  "pages/artisan/EditProfilePage",
  "pages/admin/AdminDashboardPage",
  "pages/admin/UsersPage",
  "pages/admin/UserDetailPage",
  "pages/admin/DeletedUserPage",
];

for (const page of pages) {
  const file = `src/${page}.jsx`;
  const name = page.split("/").pop();
  if (existsSync(file)) {
    console.log(`skip    ${file} (already exists)`);
    continue;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `export default function ${name}() {\n  return <p className="text-slate-500">${name} — coming soon.</p>;\n}\n`
  );
  console.log(`created ${file}`);
}
