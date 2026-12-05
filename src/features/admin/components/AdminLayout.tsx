import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import { LogOut, Moon, Sun } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import {
  AdminMobileNav,
  AdminSidebar,
  PharmaWellMark,
} from './AdminSidebar.tsx'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { useTheme } from '../../../hooks/useTheme'
import { getInitials } from '../../../lib/formatters'

export function AdminLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (plus horizontal nav below lg when sidebar hides) */}
        <header className="sticky top-0 z-30 border-b border-border bg-navbar">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            {/* Brand appears in header on smaller screens when sidebar shifts into navbar */}
            <div className="flex items-center gap-2.5">
              <Link to="/admin" className="flex items-center gap-2.5 lg:hidden">
                <PharmaWellMark />
                <div className="leading-tight">
                  <span className="block text-base font-bold tracking-tight text-foreground">
                    PharmaWell
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Admin Portal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle light and dark theme"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <span
                  className={
                    theme === 'light'
                      ? 'rounded-full bg-primary-soft p-1.5 text-primary'
                      : 'rounded-full p-1.5'
                  }
                >
                  <Sun className="h-3.5 w-3.5" />
                </span>
                <span
                  className={
                    theme === 'dark'
                      ? 'rounded-full bg-primary-soft p-1.5 text-primary'
                      : 'rounded-full p-1.5'
                  }
                >
                  <Moon className="h-3.5 w-3.5" />
                </span>
              </button>

              {/* Admin User Chip -> Profile */}
              <Link
                to="/admin/profile"
                className="flex items-center gap-2.5 rounded-xl px-2 py-1 transition-colors hover:bg-muted"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                  {getInitials(user?.fullName)}
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-semibold text-foreground">
                    {user?.fullName || 'Admin'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user?.role || 'Administrator'}
                  </p>
                </div>
              </Link>

              {/* Top Bar Logout */}
              <Button
                variant="outline"
                size="sm"
                isLoading={loggingOut}
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={handleLogout}
              >
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>

          {/* Horizontal Navbar when sidebar is hidden (< lg) */}
          <AdminMobileNav />
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}