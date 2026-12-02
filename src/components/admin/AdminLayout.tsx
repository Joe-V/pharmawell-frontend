import { useEffect, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { Bell, Menu, Moon, Search, Sun } from 'lucide-react'
import { AdminSidebar } from './AdminSidebar'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { getInitials } from '../../lib/formatters'

export function AdminLayout() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    navigate(`/admin/products?search=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-navbar px-4 py-3 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden w-full max-w-md sm:flex items-center"
            >
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicines, orders, products, or categories..."
                className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-16 text-sm text-foreground placeholder:text-subtle-foreground focus:border-ring focus:outline-none focus:ring-3 focus:ring-focus-halo"
              />
              <span className="pointer-events-none absolute right-2.5 flex items-center gap-1 text-[11px] font-semibold text-subtle-foreground">
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5">
                  Ctrl
                </kbd>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5">
                  K
                </kbd>
              </span>
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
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

            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-border bg-card p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <Bell className="h-4 w-4" />
            </button>

            {/* Admin User Chip (Read-only) */}
            <div className="flex items-center gap-2.5 pl-1">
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
            </div>
          </div>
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