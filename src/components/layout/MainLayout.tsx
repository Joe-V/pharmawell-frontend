import { Outlet } from "react-router";
import { Navbar } from "../../features/storefront/components/Navbar.tsx";
import { Footer } from "../../features/storefront/components/Footer.tsx";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
