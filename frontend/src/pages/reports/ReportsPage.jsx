import { useMemo, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency } from '../../utils/format.js'

function getDateKey(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatPeriodLabel(period, reportType) {
  if (reportType === 'Monthly sales') {
    const [year, month] = period.split('-').map(Number)
    return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })
      .format(new Date(year, month - 1, 1))
  }
  const [year, month, day] = period.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day))
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function ReportsPage() {
  const { sales, products, users } = useStore()
  const [reportType, setReportType] = useState('Daily sales')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const salesInRange = useMemo(() => sales.filter((sale) => {
    if (sale.status === 'Refunded') return false
    const dateKey = getDateKey(sale.date)
    if (!dateKey) return false
    if (startDate && dateKey < startDate) return false
    if (endDate && dateKey > endDate) return false
    return true
  }), [sales, startDate, endDate])

  const revenue = salesInRange.reduce((sum, sale) => sum + Number(sale.total || 0), 0)
  const itemsSold = salesInRange.reduce((sum, sale) => (
    sum + sale.items.reduce((quantity, item) => quantity + Number(item.qty || 0), 0)
  ), 0)
  const discountsGiven = salesInRange.reduce((sum, sale) => sum + Number(sale.discount || 0), 0)
  const costByProductId = new Map(products.map((product) => [product.id, Number(product.costPrice)]))
  const costOfGoods = salesInRange.reduce((sum, sale) => (
    sum + sale.items.reduce((saleCost, item) => (
      saleCost + (costByProductId.get(item.productId) || 0) * Number(item.qty || 0)
    ), 0)
  ), 0)
  const profit = revenue - costOfGoods

  const revenueByPeriod = new Map()
  const soldByProduct = new Map()
  salesInRange.forEach((sale) => {
    const dateKey = getDateKey(sale.date)
    const period = reportType === 'Monthly sales' ? dateKey.slice(0, 7) : dateKey
    revenueByPeriod.set(period, (revenueByPeriod.get(period) || 0) + Number(sale.total || 0))
    sale.items.forEach((item) => {
      soldByProduct.set(item.productId, (soldByProduct.get(item.productId) || 0) + Number(item.qty || 0))
    })
  })

  const chartData = [...revenueByPeriod.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([period, total]) => ({
      period,
      label: formatPeriodLabel(period, reportType),
      total,
    }))
  const chartMaximum = Math.max(0, ...chartData.map((entry) => entry.total))
  const bestSellingProducts = [...soldByProduct.entries()]
    .map(([productId, quantity]) => ({
      id: productId,
      product: products.find((entry) => entry.id === productId)?.name ?? 'Unknown product',
      quantity,
    }))
    .sort((left, right) => right.quantity - left.quantity || left.product.localeCompare(right.product))
    .slice(0, 5)
  const cashierNameById = new Map(users.map((user) => [user.id, user.name]))

  function exportCsv() {
    const headers = ['ID', 'Cashier', 'Date', 'Subtotal', 'Discount', 'Total', 'Payment']
    const rows = salesInRange.map((sale) => [
      sale.id,
      cashierNameById.get(sale.cashierId) ?? 'Unknown cashier',
      sale.date,
      sale.subtotal,
      sale.discount,
      sale.total,
      sale.payment,
    ])
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `sales-${startDate || 'all'}-${endDate || 'dates'}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  }

  const bestSellerColumns = [
    { key: 'product', header: 'Product' },
    { key: 'quantity', header: 'Qty' },
  ]

  return (
    <div className="space-y-5">
      <style>{`
        @media print {
          aside,
          header,
          .reports-no-print {
            display: none !important;
          }
          body,
          #root {
            background: #fff !important;
          }
        }
      `}</style>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-3">
          <Select
            label="Report type"
            name="reportType"
            value={reportType}
            onChange={(event) => setReportType(event.target.value)}
            options={[
              { value: 'Daily sales', label: 'Daily sales' },
              { value: 'Monthly sales', label: 'Monthly sales' },
            ]}
          />
          <Input
            label="Start date"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
          <Input
            label="End date"
            name="endDate"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>
        <div className="reports-no-print flex gap-2">
          <Button type="button" onClick={() => window.print()}>Export PDF</Button>
          <Button type="button" onClick={exportCsv}>Export Excel</Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Sales report statistics">
        <StatCard title="Revenue" value={formatCurrency(revenue)} />
        <StatCard title="Profit" value={formatCurrency(profit)} />
        <StatCard title="Items sold" value={itemsSold} />
        <StatCard title="Discounts given" value={formatCurrency(discountsGiven)} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Revenue by {reportType === 'Daily sales' ? 'day' : 'month'}</h2>
          {chartData.length ? (
            <div className="flex min-h-60 items-end gap-3 overflow-x-auto border-b border-gray-200 px-1 pb-2 sm:gap-5">
              {chartData.map((entry) => {
                const height = chartMaximum > 0 ? (entry.total / chartMaximum) * 100 : 0
                return (
                  <div key={entry.period} className="flex h-56 min-w-16 flex-1 flex-col items-center justify-end">
                    <span className="mb-2 text-center text-xs text-gray-500">{formatCurrency(entry.total)}</span>
                    <div className="flex h-40 w-full items-end justify-center">
                      <div
                        className="w-full max-w-12 rounded-t-md bg-red-500"
                        style={{ height: `${height}%` }}
                        title={`${entry.label}: ${formatCurrency(entry.total)}`}
                      />
                    </div>
                    <span className="mt-2 text-center text-xs font-medium text-gray-500">{entry.label}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-gray-500">No sales in this date range.</p>
          )}
        </Card>

        <Card className="overflow-hidden p-0">
          <h2 className="px-5 pb-3 pt-5 text-lg font-semibold text-gray-900">Best-selling products</h2>
          <DataTable
            columns={bestSellerColumns}
            rows={bestSellingProducts}
            emptyMessage="No products sold in this date range."
          />
        </Card>
      </section>
    </div>
  )
}

export default ReportsPage
