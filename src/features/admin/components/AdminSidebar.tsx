import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  User,
} from 'lucide-react'
import { cx } from '../../../components/shared/cx'
import { useAuth } from '../../auth/hooks/useAuth.ts'

type NavItem = {
  label: string
  to: string
  icon: ReactNode
  end?: boolean
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/admin',
    icon: <LayoutDashboard className="h-4 w-4 shrink-0" />,
    end: true,
  },
  {
    label: 'Products & Inventory',
    to: '/admin/products',
    icon: <Package className="h-4 w-4 shrink-0" />,
  },
  {
    label: 'Categories',
    to: '/admin/categories',
    icon: <FolderKanban className="h-4 w-4 shrink-0" />,
  },
  {
    label: 'Orders',
    to: '/admin/orders',
    icon: <ShoppingBag className="h-4 w-4 shrink-0" />,
  },
  {
    label: 'Profile',
    to: '/admin/profile',
    icon: <User className="h-4 w-4 shrink-0" />,
  },
]

export function PharmaWellMark() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true" fill="none">
      <rect x="13" y="2" width="10" height="32" rx="4" className="fill-primary" />
      <rect x="2" y="13" width="32" height="10" rx="4" className="fill-secondary" />
      <rect x="13" y="13" width="10" height="10" rx="2" className="fill-primary-hover" />
    </svg>
  )
}

export function AdminMobileNav() {
  return (
    <nav
      aria-label="Admin Navigation"
      className="flex items-center gap-1.5 overflow-x-auto border-t border-border px-4 py-2.5 sm:px-6 lg:hidden"
    >
      {ADMIN_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cx(
              'inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm',
              isActive
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )
          }
        >
          {item.icon}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function AdminSidebar() {
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <aside className="hidden lg:block lg:w-64 lg:shrink-0">
      <div className="relative flex h-full flex-col justify-between overflow-hidden border-r border-border bg-navbar">
        {/* Subtle decorative glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-primary-soft opacity-60 blur-3xl"
        />

        <div className="relative z-10 flex flex-col">
          {/* Brand */}
          <div className="flex items-center gap-2.5 px-5 py-5">
            <PharmaWellMark />
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-foreground">
                PharmaWell
              </span>
              <span className="block text-xs text-muted-foreground">Admin Portal</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Admin Navigation" className="mt-2 space-y-1.5 px-3">
            {ADMIN_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div className="relative z-10 border-t border-border px-3 py-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  )
}