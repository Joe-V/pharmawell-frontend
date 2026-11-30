import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { cx } from '../shared/cx'
import { useAuth } from '../../hooks/useAuth'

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

function PharmaWellMark() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true" fill="none">
      <rect x="13" y="2" width="10" height="32" rx="4" className="fill-primary" />
      <rect x="2" y="13" width="32" height="10" rx="4" className="fill-secondary" />
      <rect x="13" y="13" width="10" height="10" rx="2" className="fill-primary-hover" />
    </svg>
  )
}

type AdminSidebarProps = {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function AdminSidebar({ mobileOpen, onCloseMobile }: AdminSidebarProps) {
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
  }

  const sidebarContent = (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-navbar border-r border-border">
      {/* Subtle decorative glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-primary-soft opacity-60 blur-3xl"
      />

      <div className="relative z-10 flex flex-col">
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <PharmaWellMark />
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-foreground">
                PharmaWell
              </span>
              <span className="block text-xs text-muted-foreground">Admin Portal</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Admin Navigation" className="mt-2 space-y-1.5 px-3">
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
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
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-overlay" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      ) : null}
    </>
  )
}