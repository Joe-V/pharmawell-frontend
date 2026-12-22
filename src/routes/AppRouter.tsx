import { Navigate, Route, Routes } from "react-router";
import { AdminLayout } from "../features/admin/components/AdminLayout.tsx";
import { MainLayout } from "../components/layout/MainLayout.tsx";
import { AdminDashboardPage } from "../features/admin/pages/AdminDashboardPage.tsx";
import { AdminProductsPage } from "../features/admin/pages/AdminProductsPage.tsx";
import { ForgotPasswordPage } from "../features/auth/pages/ForgotPasswordPage.tsx";
import { LoginPage } from "../features/auth/pages/LoginPage.tsx";
import { PasswordResetSuccessPage } from "../features/auth/pages/PasswordResetSuccessPage.tsx";
import { RegisterPage } from "../features/auth/pages/RegisterPage.tsx";
import { ResetPasswordPage } from "../features/auth/pages/ResetPasswordPage.tsx";
import { VerifyEmailPage } from "../features/auth/pages/VerifyEmailPage.tsx";
import { CartPage } from "../features/storefront/pages/CartPage.tsx";
import { CategoriesCatalog } from "../features/storefront/pages/CategoriesCatalog.tsx";
import { CheckoutPage } from "../features/storefront/pages/CheckoutPage.tsx";
import { AdminCategoriesPage } from "../features/admin/pages/AdminCategoriesPage.tsx";
import { HomePage } from "../features/storefront/pages/HomePage.tsx";
import { AdminProfilePage } from "../features/admin/pages/AdminProfilePage.tsx";
import { AdminOrderDetailsPage } from "../features/admin/pages/AdminOrderDetailsPage.tsx";
import { AdminOrdersPage } from "../features/admin/pages/AdminOrdersPage.tsx";
import { ProfilePage } from "../pages/profile/ProfilePage.tsx";
import { MyOrdersPage } from '../features/orders/pages/MyOrdersPage.tsx'
import { OrderDetailPage } from '../features/orders/pages/OrderDetailPage.tsx'
import { MedicineDetailsPage } from "../features/storefront/pages/MedicineDetailsPage.tsx";
import { MedicinesCatalog } from "../features/storefront/pages/MedicinesCatalog.tsx";
import { MedicationListsPage } from "../features/medication-lists/pages/MedicationListsPage.tsx";
import { MedicationListDetailPage } from "../features/medication-lists/pages/MedicationListDetailPage.tsx";
import { MedicationListCheckoutPage } from "../features/medication-lists/pages/MedicationListCheckoutPage.tsx";
import { DASHBOARD_ROLES, UserRole } from "../features/auth/types/auth.ts";
import { GuestRoute } from "./GuestRoute.tsx";
import { RoleRoute } from "./RoleRoute.tsx";

export function AppRouter() {
  return (
    <Routes>
      {/* Storefront + Protected Customer/Profile Pages sharing MainLayout */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="categories" element={<CategoriesCatalog />} />
        <Route path="products" element={<MedicinesCatalog />} />
        <Route path="products/:productId" element={<MedicineDetailsPage />} />

        {/* Customer-only profile */}
        <Route element={<RoleRoute allowedRoles={[UserRole.Customer]} />}>
          <Route path="profile" element={<ProfilePage />} />{" "}
        </Route>

        {/* Customer-Only Routes */}
        <Route element={<RoleRoute allowedRoles={[UserRole.Customer]} />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="my-orders" element={<MyOrdersPage />} />
          <Route path="my-orders/:orderId" element={<OrderDetailPage />} />
          <Route path="medication-lists" element={<MedicationListsPage />} />
          <Route path="medication-lists/:listId" element={<MedicationListDetailPage />} />
          <Route path="medication-lists/:listId/checkout" element={<MedicationListCheckoutPage />} />
        </Route>
      </Route>

      {/* Guest-Only Auth Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Password reset routes from email */}
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/password-reset-success"
        element={<PasswordResetSuccessPage />}
      />

      {/* Admin Routes (Admin includes pharmacist responsibilities) */}
      <Route element={<RoleRoute allowedRoles={DASHBOARD_ROLES} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
          <Route
            path="/admin/categories"
            element={<AdminCategoriesPage />}
          />{" "}
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route
            path="/admin/orders/:orderId"
            element={<AdminOrderDetailsPage />}
          />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
