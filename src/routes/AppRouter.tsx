import { Navigate, Route, Routes } from 'react-router'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { PasswordResetSuccessPage } from '../pages/auth/PasswordResetSuccessPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from '../pages/auth/VerifyEmailPage'
import { GuestRoute } from './GuestRoute'
import { ProtectedRoute } from './ProtectedRoute'
import { RoleRoute } from './RoleRoute'
import { PrimitivesPreview } from '../components/shared/PrimitivesPreview'
import { DASHBOARD_ROLES, UserRole } from '../types/auth'
import HomePage from "../pages/storefront/HomePage";
import CategoriesCatalog from "../pages/storefront/CategoriesCatalog";
import CartPage from "../pages/storefront/CartPage";
import CheckoutPage from "../pages/storefront/CheckoutPage";
import MedicineDetailsPage from "../pages/storefront/MedicineDetailsPage";
import MedicinesCatalog from "../pages/storefront/MedicinesCatalog";
import MainLayout from "../components/layout/MainLayout";
import { AdminLayout } from '../components/admin/AdminLayout'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminProductsPage } from '../pages/admin/AdminProductsPage'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-background p-6 text-foreground">
      <div className="rounded-xl border border-border bg-card px-6 py-4 text-center shadow-sm">
        <h1 className="text-xl font-bold text-primary">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Page coming soon</p>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public Storefront Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="categories" element={<CategoriesCatalog />} />
        <Route path="products" element={<MedicinesCatalog />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="products/:productId" element={<MedicineDetailsPage />} />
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

      {/* Any Authenticated User (Profile) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<PlaceholderPage title="Profile" />} />
      </Route>

      {/* Customer-Only Routes */}
      <Route element={<RoleRoute allowedRoles={[UserRole.Customer]} />}>
        <Route
          path="/my-orders"
          element={<PlaceholderPage title="Order History" />}
        />
        <Route
          path="/my-orders/:orderId"
          element={<PlaceholderPage title="Order Details" />}
        />
      </Route>

      {/* Admin & Pharmacist Routes */}
      <Route element={<RoleRoute allowedRoles={DASHBOARD_ROLES} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/categories" element={<PlaceholderPage title="Category Management" />} />
          <Route path="/admin/orders" element={<PlaceholderPage title="Admin Orders" />} />
          <Route path="/admin/orders/:orderId" element={<PlaceholderPage title="Admin Order Details" />} />
          <Route path="/admin/profile" element={<PlaceholderPage title="Admin Profile" />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
