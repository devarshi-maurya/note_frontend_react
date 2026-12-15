import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../context/auth-context'

export function RoleRoutes({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { user } = useAuth()
  return user && allowedRoles.includes(user.role)
    ? <Outlet />
    : <Navigate to="/notes" replace />
}