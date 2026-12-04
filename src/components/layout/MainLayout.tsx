import { Outlet } from "react-router";
import Navbar from "../storefront/Navbar";
import Footer from "../storefront/Footer";

export default function MainLayout() {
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
