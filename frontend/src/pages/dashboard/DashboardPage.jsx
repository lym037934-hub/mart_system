import { useAuth } from '../../context/useAuth.js'
import AdminDashboard from './AdminDashboard.jsx'
import CashierDashboard from './CashierDashboard.jsx'

function DashboardPage() {
  const { role } = useAuth()
  return role === 'admin' ? <AdminDashboard /> : <CashierDashboard />
}

export default DashboardPage
