import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProtectedRoute({ adminOnly = false, allowedRoles }) {
  const { user, role } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && role !== 'admin') return <Navigate to="/dashboard" replace />
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/dashboard" replace />

  return <Outlet />
}

export default ProtectedRoute
