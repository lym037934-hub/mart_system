function toDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPaymentMethod(value) {
  const method = String(value ?? '').trim().toLowerCase()
  return ['cash', 'card', 'qr'].includes(method) ? method : 'other'
}

function getSaleTotal(sale) {
  const total = Number(sale.total)
  return Number.isFinite(total) ? total : 0
}

function isRefunded(sale) {
  return String(sale.status ?? '').toLowerCase() === 'refunded'
}

export function getCashierStats(sales, products, cashierId, now = new Date()) {
  const today = toDate(now) ?? new Date()
  const todayKey = toDateKey(today)
  const monthKey = todayKey.slice(0, 7)
  const cashierSales = sales
    .filter((sale) => String(sale.cashierId) === String(cashierId))
    .map((sale) => ({ sale, date: toDate(sale.date) }))
    .filter(({ date }) => date !== null)
    .sort((left, right) => right.date.getTime() - left.date.getTime())
  const completedSales = cashierSales.filter(({ sale }) => !isRefunded(sale))
  const todaysSales = completedSales.filter(({ date }) => toDateKey(date) === todayKey)
  const monthlySales = completedSales.filter(({ date }) => toDateKey(date).slice(0, 7) === monthKey)
  const todayRevenue = todaysSales.reduce((sum, { sale }) => sum + getSaleTotal(sale), 0)
  const monthRevenue = monthlySales.reduce((sum, { sale }) => sum + getSaleTotal(sale), 0)
  const itemsSoldToday = todaysSales.reduce((total, { sale }) => (
    total + (sale.items ?? []).reduce((itemsTotal, item) => {
      const quantity = Number(item.qty)
      return itemsTotal + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0)
    }, 0)
  ), 0)

  const paymentCounts = { cash: 0, card: 0, qr: 0, other: 0 }
  monthlySales.forEach(({ sale }) => {
    paymentCounts[getPaymentMethod(sale.payment)] += 1
  })
  const paymentTotal = monthlySales.length
  const paymentMethods = {
    total: paymentTotal,
    methods: Object.entries(paymentCounts).map(([name, count]) => ({
      name,
      count,
      percentage: paymentTotal > 0 ? Math.round((count / paymentTotal) * 100) : 0,
    })),
  }

  const salesByDate = new Map()
  completedSales.forEach(({ sale, date }) => {
    const dateKey = toDateKey(date)
    salesByDate.set(dateKey, (salesByDate.get(dateKey) ?? 0) + getSaleTotal(sale))
  })
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))
    const dateKey = toDateKey(date)
    return {
      dateKey,
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      revenue: salesByDate.get(dateKey) ?? 0,
    }
  })
  const maximumDailyRevenue = Math.max(0, ...lastSevenDays.map((day) => day.revenue))

  const productById = new Map(products.map((product) => [String(product.id), product.name]))
  const quantitiesByProduct = new Map()
  monthlySales.forEach(({ sale }) => {
    ;(sale.items ?? []).forEach((item) => {
      const quantity = Number(item.qty)
      if (!Number.isFinite(quantity) || quantity <= 0) return
      const productId = String(item.productId)
      quantitiesByProduct.set(productId, (quantitiesByProduct.get(productId) ?? 0) + quantity)
    })
  })
  const topProducts = [...quantitiesByProduct.entries()]
    .map(([productId, quantity]) => ({
      productId,
      name: productById.get(productId) ?? 'Unknown product',
      quantity,
    }))
    .sort((left, right) => right.quantity - left.quantity || left.name.localeCompare(right.name))
    .slice(0, 5)

  return {
    sales: cashierSales.map(({ sale }) => sale),
    todayRevenue,
    todayTransactions: todaysSales.length,
    monthRevenue,
    monthTransactions: monthlySales.length,
    itemsSoldToday,
    averageSaleValue: monthlySales.length > 0 ? monthRevenue / monthlySales.length : 0,
    paymentMethods,
    lastSevenDays,
    maximumDailyRevenue,
    recentSales: cashierSales.slice(0, 5).map(({ sale }) => sale),
    topProducts,
  }
}
