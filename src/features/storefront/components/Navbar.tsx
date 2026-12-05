import { useState } from 'react'
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShoppingCart,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '../../auth/hooks/useAuth.ts'
import { useCart } from '../hooks/useCart.ts'
import { useTheme } from '../../../hooks/useTheme'
import { hasDashboardAccess } from '../../auth/types/auth.ts'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/categories' },
  { label: 'Medicines', to: '/products' },
]

function Brand() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label="PharmaWell home"
    >
      <img
        src="/pharmawell-logo.png"
        alt="PharmaWell logo"
        className="h-12 w-12 object-contain"
      />
      <span className="leading-tight">
        <span className="block text-[1.45rem] font-bold tracking-[-0.04em] text-foreground">
          PharmaWell
        </span>
        <span className="block text-sm font-medium text-muted-foreground">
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

  const isAdminOrPharmacist = hasDashboardAccess(user?.role)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-navbar/95 backdrop-blur-md">
      <div className="mx-auto grid h-19.5 max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-5 px-5 sm:px-8 xl:px-10">
        <Brand />

        <nav
          className="hidden items-center justify-center gap-5 lg:flex"
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-base font-semibold transition-colors hover:bg-primary-soft hover:text-primary ${
                  isActive ? 'bg-primary-soft text-primary' : 'text-foreground'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated && !isAdminOrPharmacist && (
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                `rounded-full px-5 py-2.5 text-base font-semibold transition-colors hover:bg-primary-soft hover:text-primary ${
                  isActive ? 'bg-primary-soft text-primary' : 'text-foreground'
                }`
              }
            >
              My Orders
            </NavLink>
          )}

          {isAdminOrPharmacist && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Portal
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-6 w-6" />
            ) : (
              <Moon className="h-6 w-6" />
            )}
          </button>

          {!isAdminOrPharmacist && (
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative grid h-11 w-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo cursor-pointer"
            >
              <ShoppingCart className="h-6 w-6" strokeWidth={2.25} />
              {itemCount > 0 && (
                <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  aria-label="Profile"
                  className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary ring-1 ring-primary/15 transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <UserRound className="h-5 w-5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/40 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-primary/55 px-6 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary-soft"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-primary px-6 py-2 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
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
            className="grid h-10 w-10 place-items-center rounded-lg text-primary hover:bg-primary-soft lg:hidden cursor-pointer"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-navbar px-5 py-4 lg:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 font-bold ${
                    isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated && !isAdminOrPharmacist && (
              <NavLink
                to="/my-orders"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-4 py-3 font-bold ${
                    isActive ? 'bg-primary-soft text-primary' : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                <ClipboardList className="h-4 w-4" />
                My Orders
              </NavLink>
            )}

            {isAdminOrPharmacist && (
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
    </header>
  )
}
