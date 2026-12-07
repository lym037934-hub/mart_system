import { formatCurrency } from '../../utils/format.js'

function ProductGrid({ products, onAddProduct }) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
        No products found.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => {
        const outOfStock = product.stock === 0
        return (
          <button
            key={product.id}
            type="button"
            disabled={outOfStock}
            onClick={() => onAddProduct(product)}
            className={`overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-sm transition hover:border-green-500 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-55 ${outOfStock ? 'grayscale' : ''}`}
          >
            <div className="flex h-24 items-center justify-center bg-gray-100 text-xs font-medium text-gray-400">
              Product image
            </div>
            <div className="space-y-1.5 p-3">
              <p className="line-clamp-2 min-h-10 text-sm font-semibold text-gray-900">{product.name}</p>
              <p className="text-sm font-bold text-green-700">{formatCurrency(product.sellingPrice)}</p>
              {outOfStock ? (
                <p className="text-xs font-medium text-red-600">Out of stock</p>
              ) : (
                <p className="text-xs text-gray-500">{product.stock} in stock</p>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}

export default ProductGrid
