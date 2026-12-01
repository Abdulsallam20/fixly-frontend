import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AccountSettingsPage from "./pages/account/AccountSettingsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import DeletedUserPage from "./pages/admin/DeletedUserPage";
import UserDetailPage from "./pages/admin/UserDetailPage";
import UsersPage from "./pages/admin/UsersPage";
import ArtisanDashboardPage from "./pages/artisan/ArtisanDashboardPage";
import CreateProfilePage from "./pages/artisan/CreateProfilePage";
import EditProfilePage from "./pages/artisan/EditProfilePage";
import ArtisanDetailPage from "./pages/artisans/ArtisanDetailPage";
import ArtisanListPage from "./pages/artisans/ArtisanListPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyOtpPage from "./pages/auth/VerifyOtpPage";
import CreateBookingPage from "./pages/bookings/CreateBookingPage";
import MyBookingsPage from "./pages/bookings/MyBookingsPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import HouseOwnerDashboardPage from "./pages/owner/HouseOwnerDashboardPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import DashboardRedirect from "./routes/DashboardRedirect";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/artisans" element={<ArtisanListPage />} />
        <Route path="/artisans/:profileId" element={<ArtisanDetailPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/account" element={<AccountSettingsPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
        </Route>

        {/* Homeowners only */}
        <Route element={<ProtectedRoute allowedRoles={["house_owner"]} />}>
          <Route path="/owner/dashboard" element={<HouseOwnerDashboardPage />} />
          <Route path="/book/:profileId" element={<CreateBookingPage />} />
        </Route>

        {/* Artisans only */}
        <Route element={<ProtectedRoute allowedRoles={["artisan"]} />}>
          <Route path="/artisan/dashboard" element={<ArtisanDashboardPage />} />
          <Route path="/artisan/profile/create" element={<CreateProfilePage />} />
          <Route path="/artisan/profile/edit" element={<EditProfilePage />} />
        </Route>

        {/* Administrators only */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/users/:id" element={<UserDetailPage />} />
          <Route path="/admin/deleted-users" element={<DeletedUserPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
