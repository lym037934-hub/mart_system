import { NavLink } from 'react-router-dom'
import { Store } from 'lucide-react'
import { menuByRole } from '../../config/menu.js'
import { useAuth } from '../../context/useAuth.js'

function Sidebar() {
  const { role } = useAuth()
  const menu = menuByRole[role] ?? menuByRole.cashier

  return (
    <aside className="w-full shrink-0 bg-red-600 px-4 py-5 text-white md:min-h-screen md:w-64 md:px-5">
      <div className="mb-7 flex items-center gap-3 px-2">
        <span className="rounded-lg bg-white/15 p-2"><Store size={22} /></span>
        <div>
          <p className="font-bold leading-tight">Convenience Mart</p>
          <p className="mt-1 text-xs capitalize text-red-100">{role} workspace</p>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {menu.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={`${label}-${path}`}
            to={path}
            className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-white text-red-600 shadow-sm' : 'text-red-50 hover:bg-red-500'
            }`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
