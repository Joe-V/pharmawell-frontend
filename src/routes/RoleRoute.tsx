import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth.ts'
import { getDefaultRouteForRole, type UserRole } from '../features/auth/types/auth.ts'

type RoleRouteProps = {
  allowedRoles: readonly UserRole[]
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteForRole(user?.role)} replace />
  }

  return <Outlet />
}