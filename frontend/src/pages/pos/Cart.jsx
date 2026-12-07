import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { formatCurrency } from '../../utils/format.js'

const paymentMethods = ['Cash', 'Card', 'QR']

function Cart({
  items,
  subtotal,
  discount,
  total,
  payment,
  onPaymentChange,
  amountReceived,
  onAmountReceivedChange,
  onDispatch,
  onComplete,
  message,
}) {
  const receivedAmount = Number(amountReceived)
  const changeDue = Number.isFinite(receivedAmount) ? receivedAmount - total : 0

  return (
    <section className="flex h-full flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">Current order</h2>
        {items.length > 0 && (
          <Button
            type="button"
            variant="subtle"
            className="px-2 py-1 text-xs text-red-600"
            onClick={() => onDispatch({ type: 'clear' })}
          >
            Clear
          </Button>
        )}
      </div>

      <div className="min-h-36 flex-1 space-y-3 overflow-y-auto">
        {items.length === 0 ? (
          <p className="rounded-lg bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
            No items in the cart yet.
          </p>
        ) : items.map((item) => (
          <div key={item.product.id} className="border-b border-gray-100 pb-3 last:border-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">{item.product.name}</p>
                <p className="mt-1 text-xs text-gray-500">{formatCurrency(item.product.sellingPrice)} each</p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-gray-900">{formatCurrency(item.lineTotal)}</p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Decrease ${item.product.name} quantity`}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => onDispatch({ type: 'decrease', productId: item.product.id })}
                >
                  −
                </button>
                <span className="min-w-5 text-center text-sm font-medium">{item.qty}</span>
                <button
                  type="button"
                  aria-label={`Increase ${item.product.name} quantity`}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => onDispatch({
                    type: 'increase',
                    productId: item.product.id,
                    maxStock: item.product.stock,
                  })}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="text-xs font-medium text-red-600 hover:text-red-700"
                onClick={() => onDispatch({ type: 'remove', productId: item.product.id })}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {message && <p role="status" className="mt-3 text-sm text-red-600">{message}</p>}

      <div className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Discount</span><span className="text-red-600">-{formatCurrency(discount)}</span>
        </div>
        <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-gray-900">
          <span>Total</span><span>{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-gray-700">Payment method</p>
        <div className="grid grid-cols-3 gap-2">
          {paymentMethods.map((method) => (
            <button
              key={method}
              type="button"
              aria-pressed={payment === method}
              onClick={() => onPaymentChange(method)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                payment === method
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      {payment === 'Cash' && (
        <div className="mt-4 space-y-2">
          <Input
            label="Amount received"
            name="amountReceived"
            type="number"
            min="0"
            step="0.01"
            placeholder="Enter amount received"
            value={amountReceived}
            onChange={(event) => onAmountReceivedChange(event.target.value)}
          />
          <div className="flex justify-between text-sm text-gray-600">
            <span>Change due</span>
            <span className={changeDue < 0 ? 'text-red-600' : 'font-medium text-gray-900'}>
              {formatCurrency(changeDue)}
            </span>
          </div>
        </div>
      )}

      <Button
        type="button"
        className="mt-5 w-full"
        disabled={items.length === 0}
        onClick={onComplete}
      >
        Complete sale
      </Button>
    </section>
  )
}

export default Cart
