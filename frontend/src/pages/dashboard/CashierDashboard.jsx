import { Link } from 'react-router-dom'
import Badge from '../../components/ui/Badge.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency } from '../../utils/format.js'

function getLocalDateKey(value) {
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function CashierDashboard() {
  const { user: authUser } = useAuth()
  const { sales, users } = useStore()
  const currentUser = users.find((item) => (
    item.name.trim().toLowerCase() === authUser?.name.trim().toLowerCase()
    && item.role.toLowerCase() === authUser?.role.toLowerCase()
  ))
  const mySales = currentUser
    ? sales.filter((sale) => sale.cashierId === currentUser.id)
    : []
  const todayKey = getLocalDateKey(new Date())
  const todaysSales = mySales.filter((sale) => (
    sale.status !== 'Refunded' && getLocalDateKey(sale.date) === todayKey
  ))
  const todaysTotal = todaysSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0)
  const recentSales = [...mySales]
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
    .slice(0, 5)

  const columns = [
    { key: 'id', header: 'ID', render: (id) => <span className="font-medium text-gray-900">#{id}</span> },
    {
      key: 'date',
      header: 'Time',
      render: (date) => timeFormatter.format(new Date(date)),
    },
    { key: 'total', header: 'Total', render: (total) => formatCurrency(total) },
    { key: 'payment', header: 'Payment' },
    {
      key: 'status',
      header: 'Status',
      render: (status) => (
        <Badge color={status === 'Refunded' ? 'red' : 'green'}>
          {status ?? 'Completed'}
        </Badge>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Cashier Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Your sales overview.</p>
        </div>
        <Link
          to="/pos"
          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200"
        >
          Start new sale
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2" aria-label="My sales statistics">
        <StatCard title="My sales today" value={formatCurrency(todaysTotal)} />
        <StatCard title="My transactions" value={todaysSales.length} />
      </section>

      <Card className="overflow-hidden p-0">
        <h2 className="px-5 pb-3 pt-5 text-lg font-semibold text-gray-900">My recent sales</h2>
        <DataTable
          columns={columns}
          rows={recentSales}
          emptyMessage="No recent sales."
        />
      </Card>
    </div>
  )
}

export default CashierDashboard
