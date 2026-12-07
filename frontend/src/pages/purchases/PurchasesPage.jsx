import { useRef, useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { useAuth } from '../../context/useAuth.js'
import { formatCurrency } from '../../utils/format.js'

function PurchasesPage() {
  const { user } = useAuth()
  const { products, suppliers, purchases, addPurchase, receivePurchase } = useStore()
  const [supplierId, setSupplierId] = useState('')
  const [lineItems, setLineItems] = useState([])
  const [error, setError] = useState('')
  const nextItemKey = useRef(1)

  const total = lineItems.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.cost) || 0),
    0,
  )
  const sortedPurchases = [...purchases].sort((left, right) => {
    const leftNumber = Number(String(left.id).match(/\d+$/)?.[0]) || 0
    const rightNumber = Number(String(right.id).match(/\d+$/)?.[0]) || 0
    return rightNumber - leftNumber
  })

  function addLineItem() {
    setLineItems((items) => [...items, {
      key: nextItemKey.current++,
      productId: '',
      qty: '',
      cost: '',
    }])
    setError('')
  }

  function updateLineItem(key, field, value) {
    setLineItems((items) => items.map((item) => (
      item.key === key ? { ...item, [field]: value } : item
    )))
    setError('')
  }

  function removeLineItem(key) {
    setLineItems((items) => items.filter((item) => item.key !== key))
    setError('')
  }

  function handleConfirmPurchase(event) {
    event.preventDefault()
    const selectedSupplier = suppliers.find((item) => String(item.id) === supplierId)
    let validationError = ''
    if (!selectedSupplier) validationError = 'Select a supplier.'
    else if (!lineItems.length) validationError = 'Add at least one product.'
    else if (lineItems.some((item) => (
      !item.productId
      || !products.some((product) => String(product.id) === item.productId)
      || !Number.isFinite(Number(item.qty))
      || Number(item.qty) <= 0
      || !Number.isFinite(Number(item.cost))
      || Number(item.cost) <= 0
    ))) {
      validationError = 'Choose a product and enter a quantity and cost greater than 0 for each item.'
    }

    setError(validationError)
    if (validationError) return

    const purchaseNumber = purchases.reduce((max, purchase) => {
      const number = Number(String(purchase.id).match(/\d+$/)?.[0]) || 0
      return Math.max(max, number)
    }, 210) + 1
    const date = new Date()
    const purchaseDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')

    addPurchase({
      id: `P-${purchaseNumber}`,
      supplier: selectedSupplier.name,
      date: purchaseDate,
      items: lineItems.map((item) => ({
        productId: Number(item.productId),
        qty: Number(item.qty),
        cost: Number(item.cost),
      })),
      total,
      status: 'Pending',
    })
    setSupplierId('')
    setLineItems([])
    setError('')
  }

  const lineItemColumns = [
    {
      key: 'productId',
      header: 'Product',
      render: (productId, item) => (
        <Select
          aria-label={`Product for line ${item.key}`}
          name={`product-${item.key}`}
          value={productId}
          required
          onChange={(event) => updateLineItem(item.key, 'productId', event.target.value)}
          options={[
            { value: '', label: 'Select product' },
            ...products.map((product) => ({ value: String(product.id), label: product.name })),
          ]}
        />
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      render: (qty, item) => (
        <Input
          aria-label={`Quantity for line ${item.key}`}
          name={`qty-${item.key}`}
          type="number"
          min="0"
          step="any"
          value={qty}
          required
          onChange={(event) => updateLineItem(item.key, 'qty', event.target.value)}
        />
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      render: (cost, item) => (
        <Input
          aria-label={`Unit cost for line ${item.key}`}
          name={`cost-${item.key}`}
          type="number"
          min="0"
          step="any"
          value={cost}
          required
          onChange={(event) => updateLineItem(item.key, 'cost', event.target.value)}
        />
      ),
    },
    {
      key: 'remove',
      header: '',
      render: (_, item) => (
        <button
          type="button"
          aria-label={`Remove line ${item.key}`}
          className="font-medium text-red-600 hover:text-red-700"
          onClick={() => removeLineItem(item.key)}
        >
          Remove
        </button>
      ),
    },
  ]

  const historyColumns = [
    { key: 'id', header: 'PO' },
    { key: 'supplier', header: 'Supplier' },
    { key: 'total', header: 'Total', render: (value) => formatCurrency(value) },
    {
      key: 'status',
      header: 'Status',
      render: (status) => <Badge color={status === 'Pending' ? 'amber' : 'green'}>{status}</Badge>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (_, purchase) => purchase.status === 'Pending' ? (
        <Button
          type="button"
          variant="subtle"
          className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
          onClick={() => receivePurchase(purchase.id, user.id)}
        >
          Receive
        </Button>
      ) : null,
    },
  ]

  return (
    <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h1 className="mb-5 text-lg font-semibold text-gray-900">New purchase order</h1>
        <form noValidate onSubmit={handleConfirmPurchase} className="space-y-5">
          <Select
            label="Supplier"
            name="supplier"
            value={supplierId}
            onChange={(event) => {
              setSupplierId(event.target.value)
              setError('')
            }}
            required
            options={[
              { value: '', label: 'Select supplier' },
              ...suppliers.map((supplier) => ({ value: String(supplier.id), label: supplier.name })),
            ]}
          />

          <div className="space-y-3">
            <DataTable
              columns={lineItemColumns}
              rows={lineItems}
              emptyMessage="No products added."
            />
            <Button
              type="button"
              variant="secondary"
              className="border-red-200 text-red-600 hover:bg-red-50"
              onClick={addLineItem}
            >
              Add product
            </Button>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-sm">
            <span className="font-medium text-gray-700">Total</span>
            <span className="text-lg font-semibold text-gray-900">{formatCurrency(total)}</span>
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full">Confirm purchase</Button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Purchase history</h2>
        </div>
        <DataTable
          columns={historyColumns}
          rows={sortedPurchases}
          emptyMessage="No purchase orders found."
        />
      </div>
    </section>
  )
}

export default PurchasesPage
