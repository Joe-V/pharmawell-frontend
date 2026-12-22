import { useEffect, useState } from 'react'
import {
  ClipboardList,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import { Link, NavLink } from 'react-router'
// Keep your existing Codex paths for these 4 imports:
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { hasDashboardAccess } from '../../auth/types/auth.ts'
import { useCart } from '../hooks/useCart.ts'
import { useTheme } from '../../../hooks/useTheme.ts'
import { CommandPalette } from './CommandPalette.tsx'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/categories' },
  { label: 'Medicines', to: '/products' },
]

function Brand() {
  return (
    <Link
      to="/"
      className="group flex shrink-0 items-center gap-2.5"
      aria-label="PharmaWell home"
    >
      <img
        src="/pharmawell-logo.png"
        alt="PharmaWell logo"
        className="h-12 w-12 object-contain transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105"
      />
      <span className="hidden leading-tight sm:block">
        <span className="block text-[1.45rem] font-bold tracking-[-0.04em] text-foreground transition-colors group-hover:text-primary">
          PharmaWell
        </span>
        <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Online Pharmacy
        </span>
      </span>
    </Link>
  )
}

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated, user, logout } = useAuth()
  const { itemCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [spotlightOpen, setSpotlightOpen] = useState(false)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSpotlightOpen((open) => !open)
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const isAdmin = hasDashboardAccess(user?.role)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-navbar/90 backdrop-blur-md">
      <div className="mx-auto grid h-19.5 max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3 sm:gap-5 sm:px-8 xl:px-10">
        <Brand />

        <nav
          className="hidden items-center justify-center gap-4 xl:flex"
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-soft hover:text-primary ${
                  isActive ? 'bg-primary-soft text-primary shadow-2xs' : 'text-foreground'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated && !isAdmin && (
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-soft hover:text-primary ${
                  isActive ? 'bg-primary-soft text-primary shadow-2xs' : 'text-foreground'
                }`
              }
            >
              My Orders
            </NavLink>
          )}

          {isAuthenticated && !isAdmin && (
            <NavLink
              to="/medication-lists"
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-soft hover:text-primary ${
                  isActive ? 'bg-primary-soft text-primary shadow-2xs' : 'text-foreground'
                }`
              }
            >
              Medication Lists
            </NavLink>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-4 py-2 text-sm font-bold text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Portal
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setSpotlightOpen(true)}
            className="group flex h-10 items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 text-xs text-muted-foreground shadow-2xs transition-all hover:border-primary/40 hover:bg-card hover:text-foreground cursor-pointer"
            aria-label="Search medicines"
          >
            <Search className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline">Search medicines...</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground sm:inline-flex">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-primary transition-all hover:bg-primary-soft active:scale-90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
          >
            {theme === 'dark' ? (
              <Sun className="h-6 w-6 transition-transform duration-300 hover:rotate-45" />
            ) : (
              <Moon className="h-6 w-6 transition-transform duration-300 hover:-rotate-12" />
            )}
          </button>

          {!isAdmin && (
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="group relative grid h-11 w-11 cursor-pointer place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
            >
              <ShoppingCart
                className="h-6 w-6 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110"
                strokeWidth={2.25}
              />
              {itemCount > 0 && (
                <span
                  key={itemCount}
                  className="animate-badge-pop absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground shadow-xs"
                >
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          <div className="hidden items-center gap-3 xl:flex">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  aria-label="Profile"
                  className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary ring-1 ring-primary/15 transition-all hover:scale-105 hover:bg-primary hover:text-primary-foreground"
                >
                  <UserRound className="h-5 w-5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/40 px-4 py-2 text-sm font-semibold text-primary transition-all hover:-translate-y-0.5 hover:bg-primary-soft active:translate-y-0"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-primary/55 px-6 py-2 text-sm font-bold text-primary transition-all hover:-translate-y-0.5 hover:bg-primary-soft active:scale-95"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-primary px-6 py-2 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:-translate-y-0.5 hover:bg-primary-hover active:scale-95"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-primary transition-transform hover:bg-primary-soft active:scale-90 xl:hidden"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="animate-dialog-in border-t border-border bg-navbar px-5 py-4 xl:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 font-bold transition-colors ${
                    isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated && !isAdmin && (
              <NavLink
                to="/my-orders"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-4 py-3 font-bold transition-colors ${
                    isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                <ClipboardList className="h-4 w-4" />
                My Orders
              </NavLink>
            )}

            {isAuthenticated && !isAdmin && (
              <NavLink
                to="/medication-lists"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-4 py-3 font-bold transition-colors ${
                    isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                <ListChecks className="h-4 w-4" />
                Medication Lists
              </NavLink>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-primary-soft px-4 py-3 font-bold text-primary"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Portal
              </Link>
            )}

            <div className="mt-2 flex gap-3 border-t border-border pt-4 md:hidden">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary ring-1 ring-primary/15"
                  >
                    <UserRound className="h-5 w-5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      void logout()
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-primary/40 px-4 py-2.5 font-semibold text-primary hover:bg-primary-soft"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-full border border-primary/55 px-4 py-2.5 text-center font-bold text-primary"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center font-bold text-primary-foreground"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}

      <CommandPalette
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
      />
    </header>
  )
}
