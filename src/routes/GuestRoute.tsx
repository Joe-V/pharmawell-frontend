import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth.ts'
import { getDefaultRouteForRole } from '../features/auth/types/auth.ts'

export function GuestRoute() {
  const { isAuthenticated, user } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={getDefaultRouteForRole(user?.role)} replace />
  }

  return <Outlet />
}