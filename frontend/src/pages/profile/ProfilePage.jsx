import { Link, useNavigate } from 'react-router-dom'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency, formatDate } from '../../utils/format.js'
import { getCashierStats } from '../../utils/cashierStats.js'

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const cashierSaleColumns = [
  {
    key: 'id',
    header: 'ID',
    render: (id) => <span className="font-medium text-gray-900">#{id}</span>,
  },
  { key: 'time', header: 'Time' },
  { key: 'payment', header: 'Payment' },
  { key: 'total', header: 'Total', render: (total) => formatCurrency(total) },
]

function ProfileHeader({ user, role }) {
  const name = user?.name ?? 'Unknown user'
  const initial = name.trim().charAt(0).toUpperCase() || 'U'
  const isAdmin = role === 'admin'

  return (
    <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <span
        aria-hidden="true"
        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-red-100 text-3xl font-semibold text-red-700"
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-semibold text-gray-900">{name}</h1>
        <p className="mt-1 break-all text-sm text-gray-500">{user?.email ?? ''}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Badge color={isAdmin ? 'red' : 'gray'}>{isAdmin ? 'Administrator' : 'Cashier'}</Badge>
          {user?.createdAt && (
            <p className="text-sm text-gray-500">Member since {formatDate(user.createdAt)}</p>
          )}
        </div>
        <p className="mt-4 text-sm text-gray-500">
          To change your name, email, or password, ask an administrator.
        </p>
      </div>
    </Card>
  )
}

function CashierPerformance({ stats, onStartSale }) {
  const statCards = [
    { title: "Today's sales", value: formatCurrency(stats.todayRevenue) },
    { title: "Today's transactions", value: stats.todayTransactions },
    { title: "This month's sales", value: formatCurrency(stats.monthRevenue) },
    { title: "This month's transactions", value: stats.monthTransactions },
    { title: 'Items sold today', value: stats.itemsSoldToday },
    { title: 'Average sale value this month', value: formatCurrency(stats.averageSaleValue) },
  ]

  if (stats.sales.length === 0) {
    return (
      <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Your sales statistics">
          {statCards.map((stat) => <StatCard key={stat.title} {...stat} />)}
        </section>
        <Card className="flex flex-col items-center gap-4 py-10 text-center">
          <p className="text-sm text-gray-600">No sales yet. Start a new sale</p>
          <Button onClick={onStartSale}>Start a new sale</Button>
        </Card>
      </>
    )
  }

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Your sales statistics">
        {statCards.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Last 7 days</h2>
          <div className="flex h-48 items-end gap-3 border-b border-gray-200 px-1 sm:gap-5">
            {stats.lastSevenDays.map((day) => {
              const height = stats.maximumDailyRevenue > 0
                ? (day.revenue / stats.maximumDailyRevenue) * 100
                : 0
              return (
                <div key={day.dateKey} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <span className="mb-2 min-h-4 text-center text-xs text-gray-500">
                    {day.revenue > 0 ? formatCurrency(day.revenue) : ''}
                  </span>
                  <div className="flex h-32 w-full items-end justify-center">
                    <div
                      className="w-full max-w-10 rounded-t-md bg-red-500 transition-all"
                      style={{ height: `${height}%` }}
                      title={`${day.label}: ${formatCurrency(day.revenue)}`}
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-gray-500">{day.label}</span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Payment methods</h2>
          {stats.paymentMethods.total > 0 ? (
            <ul className="space-y-4">
              {stats.paymentMethods.methods.map((method) => (
                <li key={method.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium capitalize text-gray-700">{method.name}</span>
                    <span className="shrink-0 text-gray-500">
                      {method.count} ({method.percentage}%)
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-gray-100"
                    role="progressbar"
                    aria-label={`${method.name} payments`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={method.percentage}
                  >
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{ width: `${method.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">No payments this month.</p>
          )}
        </Card>
      </section>

      <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
            <h2 className="text-lg font-semibold text-gray-900">Recent sales</h2>
            <Link to="/sales" className="shrink-0 text-sm font-medium text-red-600 hover:text-red-700">
              View all
            </Link>
          </div>
          <DataTable
            columns={cashierSaleColumns}
            rows={stats.recentSales.map((sale) => ({
              ...sale,
              time: timeFormatter.format(new Date(sale.date)),
            }))}
            emptyMessage="No recent sales."
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Top products sold by you</h2>
          {stats.topProducts.length > 0 ? (
            <ol className="divide-y divide-gray-100">
              {stats.topProducts.map((product, index) => (
                <li key={product.productId} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="min-w-0 truncate text-sm font-medium text-gray-800">
                    <span className="mr-2 text-gray-400">{index + 1}.</span>
                    {product.name}
                  </span>
                  <span className="shrink-0 text-sm text-gray-500">
                    {product.quantity} {product.quantity === 1 ? 'item' : 'items'}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">No products sold this month.</p>
          )}
        </Card>
      </section>
    </>
  )
}

function AdminInfo() {
  const quickLinks = [
    { label: 'Users', to: '/users' },
    { label: 'Reports', to: '/reports' },
    { label: 'Settings', to: '/settings' },
  ]

  return (
    <Card>
      <h2 className="text-lg font-semibold text-gray-900">Administrator</h2>
      <p className="mt-1 text-sm text-gray-500">Role: Administrator</p>
      <h3 className="mb-3 mt-6 text-sm font-semibold text-gray-700">Quick links</h3>
      <div className="flex flex-wrap gap-3">
        {quickLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </Card>
  )
}

function ProfilePage() {
  const { user: authUser } = useAuth()
  const { users, sales, products } = useStore()
  const navigate = useNavigate()
  const profileUser = users.find((item) => String(item.id) === String(authUser?.id)) ?? authUser
  const role = String(profileUser?.role ?? authUser?.role ?? '').toLowerCase()
  const stats = getCashierStats(sales, products, authUser?.id)

  return (
    <div className="space-y-5">
      <ProfileHeader user={profileUser} role={role} />
      {role === 'admin'
        ? <AdminInfo />
        : <CashierPerformance stats={stats} onStartSale={() => navigate('/pos')} />}
    </div>
  )
}

export default ProfilePage
