import { useMemo, useReducer, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency, formatDate } from '../../utils/format.js'
import Cart from './Cart.jsx'
import ProductGrid from './ProductGrid.jsx'

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const currentItem = state.items.find((item) => item.productId === action.productId)
      if (action.maxStock < 1) {
        return { ...state, message: 'This product is out of stock.' }
      }
      if (currentItem && currentItem.qty >= action.maxStock) {
        return { ...state, message: `Only ${action.maxStock} available in stock.` }
      }
      return {
        items: currentItem
          ? state.items.map((item) => (
            item.productId === action.productId ? { ...item, qty: item.qty + 1 } : item
          ))
          : [...state.items, { productId: action.productId, qty: 1 }],
        message: '',
      }
    }
    case 'increase': {
      const currentItem = state.items.find((item) => item.productId === action.productId)
      if (!currentItem) return state
      if (currentItem.qty >= action.maxStock) {
        return { ...state, message: `Only ${action.maxStock} available in stock.` }
      }
      return {
        items: state.items.map((item) => (
          item.productId === action.productId ? { ...item, qty: item.qty + 1 } : item
        )),
        message: '',
      }
    }
    case 'decrease': {
      const currentItem = state.items.find((item) => item.productId === action.productId)
      if (!currentItem) return state
      return {
        items: currentItem.qty <= 1
          ? state.items.filter((item) => item.productId !== action.productId)
          : state.items.map((item) => (
            item.productId === action.productId ? { ...item, qty: item.qty - 1 } : item
          )),
        message: '',
      }
    }
    case 'remove':
      return {
        items: state.items.filter((item) => item.productId !== action.productId),
        message: '',
      }
    case 'message':
      return { ...state, message: action.message }
    case 'clear':
      return { items: [], message: '' }
    default:
      return state
  }
}

function toCents(value) {
  return Math.round(Number(value) * 100)
}

function localDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDiscountFor(productId, discounts, today) {
  return discounts.find((discount) => (
    discount.productId === productId
    && String(discount.startDate).slice(0, 10) <= today
    && String(discount.endDate).slice(0, 10) >= today
  ))
}

function getDiscountCents(product, qty, discount) {
  if (!discount || Number(discount.value) <= 0) return 0
  const lineSubtotal = toCents(product.sellingPrice) * qty
  const discountCents = discount.type === 'Percentage'
    ? Math.round(lineSubtotal * Number(discount.value) / 100)
    : toCents(discount.value) * qty
  return Math.min(lineSubtotal, discountCents)
}

function PosPage() {
  const { products, categories, discounts, sales, settings, users, addSale } = useStore()
  const { user } = useAuth()
  const storeUser = users.find((item) => (
    item.name.trim().toLowerCase() === user?.name.trim().toLowerCase()
    && item.role.toLowerCase() === user?.role.toLowerCase()
  ))
  const [cart, dispatch] = useReducer(cartReducer, { items: [], message: '' })
  const [barcode, setBarcode] = useState('')
  const [barcodeMessage, setBarcodeMessage] = useState('')
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [payment, setPayment] = useState('Cash')
  const [amountReceived, setAmountReceived] = useState('')
  const [saleError, setSaleError] = useState('')
  const [receipt, setReceipt] = useState(null)

  const categoryNames = [...new Set(categories.map((category) => category.name))]
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
  const filteredProducts = products.filter((product) => (
    product.name.toLowerCase().includes(search.trim().toLowerCase())
    && (activeCategory === 'All' || categoryNameById.get(product.categoryId) === activeCategory)
  ))

  const today = localDateKey(new Date())
  const cartLines = useMemo(() => cart.items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    if (!product) return []
    const discount = getDiscountFor(product.id, discounts, today)
    const subtotalCents = toCents(product.sellingPrice) * item.qty
    const discountCents = getDiscountCents(product, item.qty, discount)
    return [{
      product,
      qty: item.qty,
      subtotalCents,
      discountCents,
      lineTotal: (subtotalCents - discountCents) / 100,
    }]
  }), [cart.items, products, discounts, today])

  const subtotalCents = cartLines.reduce((sum, item) => sum + item.subtotalCents, 0)
  const discountCents = cartLines.reduce((sum, item) => sum + item.discountCents, 0)
  const totalCents = subtotalCents - discountCents
  const subtotal = subtotalCents / 100
  const discountTotal = discountCents / 100
  const total = totalCents / 100

  function addProduct(product) {
    dispatch({ type: 'add', productId: product.id, maxStock: product.stock })
    setSaleError('')
  }

  function handleCartAction(action) {
    dispatch(action)
    if (action.type !== 'message') setSaleError('')
  }

  function handleBarcodeSubmit(event) {
    event.preventDefault()
    const value = barcode.trim()
    const product = products.find((item) => String(item.barcode) === value)
    if (!product) {
      setBarcodeMessage('Product not found.')
    } else {
      setBarcodeMessage('')
      addProduct(product)
    }
    setBarcode('')
  }

  function handlePaymentChange(method) {
    setPayment(method)
    setSaleError('')
  }

  function handleCompleteSale() {
    if (cartLines.length === 0) return
    if (!storeUser) {
      setSaleError('Could not match the logged-in user to a store account.')
      return
    }
    if (payment === 'Cash' && (!amountReceived.trim() || toCents(amountReceived) < totalCents)) {
      setSaleError('Amount received must cover the total.')
      return
    }

    const saleNumber = sales.reduce((highest, sale) => {
      const match = String(sale.id).match(/^T-(\d+)$/)
      return match ? Math.max(highest, Number(match[1])) : highest
    }, 1044) + 1
    const sale = {
      id: `T-${saleNumber}`,
      cashierId: storeUser.id,
      date: new Date().toISOString(),
      items: cart.items.map((item) => {
        const product = products.find((entry) => entry.id === item.productId)
        return { productId: item.productId, qty: item.qty, price: product.sellingPrice }
      }),
      subtotal,
      discount: discountTotal,
      total,
      payment,
      status: 'Completed',
    }

    try {
      addSale(sale)
      setReceipt({
        ...sale,
        cashierName: storeUser.name,
        items: sale.items.map((item) => ({
          ...item,
          name: products.find((product) => product.id === item.productId).name,
        })),
      })
      dispatch({ type: 'clear' })
      setAmountReceived('')
      setPayment('Cash')
      setSaleError('')
    } catch (error) {
      setSaleError(error instanceof Error ? error.message : 'Unable to complete sale.')
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">New Sale</h1>
        <p className="mt-1 text-sm text-gray-500">Scan a barcode or select products to start a sale.</p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="min-w-0 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <form onSubmit={handleBarcodeSubmit}>
              <Input
                label="Scan barcode"
                name="barcode"
                placeholder="Scan or enter barcode, then press Enter"
                value={barcode}
                onChange={(event) => {
                  setBarcode(event.target.value)
                  setBarcodeMessage('')
                }}
              />
            </form>
            <Input
              label="Search products"
              name="productSearch"
              placeholder="Search by product name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {barcodeMessage && <p role="status" className="-mt-2 text-sm text-red-600">{barcodeMessage}</p>}

          <div className="flex gap-2 overflow-x-auto border-b border-gray-200 pb-2">
            {['All', ...categoryNames].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition ${
                  activeCategory === category
                    ? 'border-green-600 text-green-700'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <ProductGrid products={filteredProducts} onAddProduct={addProduct} />
        </section>

        <div className="xl:sticky xl:top-5">
          <Cart
            items={cartLines}
            subtotal={subtotal}
            discount={discountTotal}
            total={total}
            payment={payment}
            onPaymentChange={handlePaymentChange}
            amountReceived={amountReceived}
            onAmountReceivedChange={(value) => {
              setAmountReceived(value)
              setSaleError('')
            }}
            onDispatch={handleCartAction}
            onComplete={handleCompleteSale}
            message={cart.message || saleError}
          />
        </div>
      </div>

      <Modal isOpen={Boolean(receipt)} title="Sale complete" onClose={() => setReceipt(null)}>
        {receipt && (
          <div className="space-y-4">
            <div className="text-center">
              <p className="font-semibold text-gray-900">{settings.storeName}</p>
              {settings.receiptHeader && <p className="mt-1 text-sm text-gray-600">{settings.receiptHeader}</p>}
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Receipt</span><span className="font-medium text-gray-900">#{receipt.id}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Cashier</span><span className="font-medium text-gray-900">{receipt.cashierName}</span>
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto border-y border-gray-100 py-3">
              {receipt.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-600">{item.name} × {item.qty}</span>
                  <span className="font-medium text-gray-900">{formatCurrency(item.qty * item.price)}</span>
                </div>
              ))}
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600"><dt>Subtotal</dt><dd>{formatCurrency(receipt.subtotal)}</dd></div>
              <div className="flex justify-between text-gray-600"><dt>Discount</dt><dd>-{formatCurrency(receipt.discount)}</dd></div>
              <div className="flex justify-between font-bold text-gray-900"><dt>Total</dt><dd>{formatCurrency(receipt.total)}</dd></div>
              <div className="flex justify-between text-gray-600"><dt>Payment</dt><dd>{receipt.payment}</dd></div>
              <div className="flex justify-between text-gray-600"><dt>Date</dt><dd>{formatDate(receipt.date)}</dd></div>
            </dl>
            {settings.receiptFooter && <p className="border-t border-gray-100 pt-3 text-center text-sm text-gray-600">{settings.receiptFooter}</p>}
            <Button type="button" className="w-full" onClick={() => setReceipt(null)}>Close</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default PosPage
