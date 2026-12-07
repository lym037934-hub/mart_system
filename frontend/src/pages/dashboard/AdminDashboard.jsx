import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency } from '../../utils/format.js'

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function AdminDashboard() {
  const { sales, products, users } = useStore()
  const today = new Date()
  const todayKey = toDateKey(today)
  const completedSales = sales.filter((sale) => sale.status !== 'Refunded')
  const todaySales = completedSales.filter((sale) => toDateKey(new Date(sale.date)) === todayKey)
  const todaysTotal = todaySales.reduce((sum, sale) => sum + Number(sale.total || 0), 0)
  const lowStockProducts = products.filter((product) => product.stock <= 10)
  const lowStockAlerts = products.filter((product) => product.stock > 0 && product.stock <= 10).length

  const salesByDate = new Map()
  completedSales.forEach((sale) => {
    const dateKey = toDateKey(new Date(sale.date))
    salesByDate.set(dateKey, (salesByDate.get(dateKey) || 0) + Number(sale.total || 0))
  })

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))
    return {
      dateKey: toDateKey(date),
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      total: salesByDate.get(toDateKey(date)) || 0,
    }
  })
  const maximumDailyTotal = Math.max(0, ...weekDays.map((day) => day.total))

  const cashierNameById = new Map(users.map((user) => [user.id, user.name]))
  const recentSales = [...sales]
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
    .slice(0, 5)
    .map((sale) => ({
      ...sale,
      cashier: cashierNameById.get(sale.cashierId) ?? 'Unknown cashier',
    }))
  const transactionColumns = [
    { key: 'id', header: 'ID', render: (id) => <span className="font-medium text-gray-900">#{id}</span> },
    { key: 'cashier', header: 'Cashier' },
    { key: 'total', header: 'Total', render: (total) => formatCurrency(total) },
    { key: 'payment', header: 'Payment' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Overview of your store’s performance.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Store statistics">
        <StatCard title="Today's sales" value={formatCurrency(todaysTotal)} />
        <StatCard title="Transactions" value={todaySales.length} />
        <StatCard title="Total products" value={products.length} />
        <StatCard title="Low-stock alerts" value={lowStockAlerts} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Sales this week</h2>
          <div className="flex h-48 items-end gap-3 border-b border-gray-200 px-1 sm:gap-5">
            {weekDays.map((day) => {
              const height = maximumDailyTotal > 0 ? (day.total / maximumDailyTotal) * 100 : 0
              return (
                <div key={day.dateKey} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <span className="mb-2 min-h-4 text-center text-xs text-gray-500">
                    {day.total > 0 ? formatCurrency(day.total) : ''}
                  </span>
                  <div className="flex h-32 w-full items-end justify-center">
                    <div
                      className="w-full max-w-10 rounded-t-md bg-red-500 transition-all"
                      style={{ height: `${height}%` }}
                      title={`${day.label}: ${formatCurrency(day.total)}`}
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-gray-500">{day.label}</span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Low stock</h2>
          {lowStockProducts.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {lowStockProducts.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="truncate text-sm font-medium text-gray-800">{product.name}</span>
                  <span className={`shrink-0 text-sm font-semibold ${product.stock === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                    {product.stock === 0 ? 'Out' : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">No low-stock products.</p>
          )}
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Card className="overflow-hidden p-0">
          <h2 className="px-5 pb-3 pt-5 text-lg font-semibold text-gray-900">Recent transactions</h2>
          <DataTable columns={transactionColumns} rows={recentSales} emptyMessage="No sales yet." />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Quick actions</h2>
          <div className="space-y-3">
            <Link
              to="/pos"
              className="flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200"
            >
              New sale
            </Link>
            <Link
              to="/products"
              className="flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200"
            >
              Add product
            </Link>
            <Link
              to="/purchases"
              className="flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200"
            >
              New purchase
            </Link>
          </div>
        </Card>
      </section>
    </div>
  )
}

export default AdminDashboard
