import {
  Boxes, ChartNoAxesCombined, ClipboardList, CreditCard,
  LayoutDashboard, Package, Percent, Settings, ShoppingBag, Tags,
  Truck, Users, UserRound, Warehouse,
} from 'lucide-react'

export const menuByRole = {
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'POS / New Sale', path: '/pos', icon: CreditCard },
    { label: 'Sales History', path: '/sales', icon: ClipboardList },
    { label: 'Products', path: '/products', icon: Package },
    { label: 'Categories', path: '/categories', icon: Tags },
    { label: 'Inventory', path: '/inventory', icon: Warehouse },
    { label: 'Purchases', path: '/purchases', icon: ShoppingBag },
    { label: 'Suppliers', path: '/suppliers', icon: Truck },
    { label: 'Discounts', path: '/discounts', icon: Percent },
    { label: 'Users', path: '/users', icon: Users },
    { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
    { label: 'Settings', path: '/settings', icon: Settings },
  ],
  cashier: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'New Sale', path: '/pos', icon: CreditCard },
    { label: 'My Sales History', path: '/sales', icon: ClipboardList },
    { label: 'Products', path: '/products', icon: Package },
    { label: 'Stock Availability', path: '/stock', icon: Boxes },
    { label: 'Profile', path: '/profile', icon: UserRound },
  ],
}
