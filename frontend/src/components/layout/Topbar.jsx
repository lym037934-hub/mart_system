import { Search, LogOut } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth.js'

const titles = {
  dashboard: 'Dashboard', pos: 'New Sale', sales: 'Sales History',
  products: 'Products', categories: 'Categories', inventory: 'Inventory',
  purchases: 'Purchases', suppliers: 'Suppliers', discounts: 'Discounts',
  users: 'Users', reports: 'Reports', settings: 'Settings',
  stock: 'Stock Availability', profile: 'Profile',
}

function Topbar() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const title = titles[pathname.split('/').filter(Boolean).pop()] ?? 'Dashboard'
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase()

  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <h1 className="text-xl font-bold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <label className="hidden items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-gray-400 sm:flex">
          <Search size={17} />
          <input aria-label="Search" placeholder="Search..." className="w-36 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400" />
        </label>
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 font-semibold text-red-700">{initial}</span>
          <span className="hidden text-sm font-medium text-gray-700 sm:block">{user?.name}</span>
        </div>
        <button type="button" onClick={logout} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}

export default Topbar
