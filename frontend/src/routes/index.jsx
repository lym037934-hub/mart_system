import { createBrowserRouter, Navigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import AppLayout from '../layouts/AppLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import PosPage from '../pages/pos/PosPage.jsx'
import SalesHistoryPage from '../pages/sales/SalesHistoryPage.jsx'
import ProductsPage from '../pages/products/ProductsPage.jsx'
import CategoriesPage from '../pages/categories/CategoriesPage.jsx'
import InventoryPage from '../pages/inventory/InventoryPage.jsx'
import PurchasesPage from '../pages/purchases/PurchasesPage.jsx'
import SuppliersPage from '../pages/suppliers/SuppliersPage.jsx'
import DiscountsPage from '../pages/discounts/DiscountsPage.jsx'
import UsersPage from '../pages/users/UsersPage.jsx'
import ReportsPage from '../pages/reports/ReportsPage.jsx'
import SettingsPage from '../pages/settings/SettingsPage.jsx'
import ProfilePage from '../pages/profile/ProfilePage.jsx'
import DashboardPage from '../pages/dashboard/DashboardPage.jsx'

const adminOnly = ['categories', 'inventory', 'purchases', 'suppliers', 'discounts', 'users', 'reports', 'settings']

const adminPages = {
  categories: <CategoriesPage />,
  inventory: <InventoryPage />,
  purchases: <PurchasesPage />,
  suppliers: <SuppliersPage />,
  discounts: <DiscountsPage />,
  users: <UsersPage />,
  reports: <ReportsPage />,
  settings: <SettingsPage />,
}

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          {
            path: 'pos',
            element: <ProtectedRoute allowedRoles={['admin', 'cashier']} />,
            children: [{ index: true, element: <PosPage /> }],
          },
          { path: 'sales', element: <SalesHistoryPage /> },
          { path: 'products', element: <ProductsPage /> },
          ...adminOnly.map((path) => ({
            path,
            element: <ProtectedRoute adminOnly />,
            children: [{ index: true, element: adminPages[path] }],
          })),
          { path: 'stock', element: <InventoryPage readOnly /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
])

