import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency, formatDate } from '../../utils/format.js'
import { useAuth } from '../../context/useAuth.js'

const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

function formatDateTime(value) {
  const date = new Date(value)
  return `${formatDate(date)} ${timeFormatter.format(date)}`
}

function SalesHistoryPage() {
  const { user, role } = useAuth()
  const { products, sales, users, settings, refundSale } = useStore()
  const [dateFilter, setDateFilter] = useState('')
  const [cashierFilter, setCashierFilter] = useState('All cashiers')
  const [paymentFilter, setPaymentFilter] = useState('All payments')
  const [selectedSaleId, setSelectedSaleId] = useState(null)
  const [receiptSale, setReceiptSale] = useState(null)
  const [confirmRefundOpen, setConfirmRefundOpen] = useState(false)

  const isCashier = role?.toLowerCase() === 'cashier'
  const canRefund = role?.toLowerCase() === 'admin'
  const currentStoreUser = users.find((item) => (
    item.name.trim().toLowerCase() === user?.name.trim().toLowerCase()
    && item.role.toLowerCase() === user?.role.toLowerCase()
  ))
  const cashierNameById = new Map(users.map((cashier) => [cashier.id, cashier.name]))
  const cashiers = users.filter((cashier) => sales.some((sale) => sale.cashierId === cashier.id))
  const filteredSales = sales.filter((sale) => {
    if (isCashier && sale.cashierId !== currentStoreUser?.id) return false
    if (dateFilter && sale.date.slice(0, 10) !== dateFilter) return false
    if (!isCashier && cashierFilter !== 'All cashiers' && String(sale.cashierId) !== cashierFilter) return false
    if (paymentFilter !== 'All payments' && sale.payment !== paymentFilter) return false
    return true
  })
  const selectedSale = filteredSales.find((sale) => sale.id === selectedSaleId) ?? null

  function handleTableClick(event) {
    if (typeof event.target?.closest !== 'function') return
    const row = event.target.closest('tr')
    const saleId = row?.querySelector('[data-sale-id]')?.getAttribute('data-sale-id')
    if (saleId) setSelectedSaleId(saleId)
  }

  function handleRefund() {
    if (selectedSale) refundSale(selectedSale.id, user.id)
    setConfirmRefundOpen(false)
  }

  const columns = [
    { key: 'id', header: 'ID', render: (id) => <span data-sale-id={id}>{id}</span> },
    { key: 'cashier', header: 'Cashier', render: (_, sale) => cashierNameById.get(sale.cashierId) ?? 'Unknown cashier' },
    { key: 'date', header: 'Date and time', render: (value) => formatDateTime(value) },
    { key: 'subtotal', header: 'Subtotal', render: (value) => formatCurrency(value) },
    { key: 'discount', header: 'Discount', render: (value) => formatCurrency(value) },
    { key: 'total', header: 'Total', render: (value) => <span className="font-semibold text-gray-900">{formatCurrency(value)}</span> },
    { key: 'payment', header: 'Payment' },
    {
      key: 'status',
      header: 'Status',
      render: (status) => (
        <Badge color={status === 'Refunded' ? 'red' : 'green'}>{status}</Badge>
      ),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (_, sale) => (
        <button
          type="button"
          className="whitespace-nowrap font-medium text-red-600 hover:text-red-700"
          onClick={(event) => {
            event.stopPropagation()
            setSelectedSaleId(sale.id)
            setReceiptSale(sale)
          }}
        >
          View receipt
        </button>
      ),
    },
  ]

  return (
    <section className="space-y-5">
      <div className={`grid gap-3 ${isCashier ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        <Input
          label="Date"
          name="sale-date"
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
        />
        {!isCashier && (
          <Select
            label="Cashier"
            name="cashier"
            value={cashierFilter}
            onChange={(event) => setCashierFilter(event.target.value)}
            options={[
              { value: 'All cashiers', label: 'All cashiers' },
              ...cashiers.map((cashier) => ({ value: String(cashier.id), label: cashier.name })),
            ]}
          />
        )}
        <Select
          label="Payment"
          name="payment"
          value={paymentFilter}
          onChange={(event) => setPaymentFilter(event.target.value)}
          options={[
            { value: 'All payments', label: 'All payments' },
            { value: 'Cash', label: 'Cash' },
            { value: 'Card', label: 'Card' },
            { value: 'QR', label: 'QR' },
          ]}
        />
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div
          id="sales-history-table"
          className="overflow-x-auto"
          onClick={handleTableClick}
        >
          {selectedSaleId && (
            <style>{`#sales-history-table tr:has([data-sale-id="${selectedSaleId}"]) { background-color: #fef2f2; }`}</style>
          )}
          <DataTable
            columns={columns}
            rows={filteredSales}
            emptyMessage="No sales match the selected filters."
          />
        </div>
        {canRefund && (
          <div className="border-t border-gray-100 px-4 py-4">
            <Button
              type="button"
              onClick={() => setConfirmRefundOpen(true)}
              disabled={!selectedSale || selectedSale.status === 'Refunded'}
              className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-200"
            >
              Refund selected sale
            </Button>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(receiptSale)}
        title="Sale receipt"
        onClose={() => setReceiptSale(null)}
      >
        {receiptSale && (
          <div>
            <div className="mb-4 text-center">
              <p className="font-semibold text-gray-900">{settings.storeName}</p>
              {settings.receiptHeader && <p className="mt-1 text-sm text-gray-600">{settings.receiptHeader}</p>}
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium text-gray-900">Sale ID:</span> {receiptSale.id}</p>
              <p><span className="font-medium text-gray-900">Cashier:</span> {cashierNameById.get(receiptSale.cashierId) ?? 'Unknown cashier'}</p>
              <p><span className="font-medium text-gray-900">Date:</span> {formatDateTime(receiptSale.date)}</p>
            </div>
            <div className="my-4 divide-y divide-gray-100 border-y border-gray-100">
              {receiptSale.items.map((item, index) => {
                const productName = products.find((product) => product.id === item.productId)?.name ?? 'Unknown product'
                return (
                  <div key={`${item.productId}-${index}`} className="flex justify-between gap-4 py-2 text-sm">
                    <span className="text-gray-700">{productName} x {item.qty}</span>
                    <span className="font-medium text-gray-900">{formatCurrency(item.qty * item.price)}</span>
                  </div>
                )
              })}
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCurrency(receiptSale.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Discount</dt><dd>{formatCurrency(receiptSale.discount)}</dd></div>
              <div className="flex justify-between font-semibold text-gray-900"><dt>Total</dt><dd>{formatCurrency(receiptSale.total)}</dd></div>
              <div className="flex justify-between"><dt>Payment method</dt><dd>{receiptSale.payment}</dd></div>
            </dl>
            {settings.receiptFooter && <p className="mt-4 border-t border-gray-100 pt-3 text-center text-sm text-gray-600">{settings.receiptFooter}</p>}
            <div className="mt-5 flex justify-end">
              <Button variant="secondary" onClick={() => setReceiptSale(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={confirmRefundOpen}
        title="Confirm refund"
        onClose={() => setConfirmRefundOpen(false)}
      >
        <p className="text-sm text-gray-600">
          Refund sale {selectedSale?.id}? The item quantities will be returned to stock.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmRefundOpen(false)}>Cancel</Button>
          <Button
            onClick={handleRefund}
            disabled={!selectedSale || selectedSale.status === 'Refunded'}
            className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-200"
          >
            Confirm refund
          </Button>
        </div>
      </Modal>
    </section>
  )
}

export default SalesHistoryPage
