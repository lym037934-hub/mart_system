import { createContext, useCallback, useContext, useMemo, useReducer } from 'react'
import {
  categories as initialCategories,
  discounts as initialDiscounts,
  products as initialProducts,
  purchases as initialPurchases,
  sales as initialSales,
  stockMovements as initialStockMovements,
  suppliers as initialSuppliers,
  users as initialUsers,
} from '../data/mockData.js'

const StoreContext = createContext(null)

function createInitialState() {
  return {
    products: initialProducts.map((item) => ({ ...item })),
    categories: initialCategories.map((item) => ({ ...item })),
    suppliers: initialSuppliers.map((item) => ({ ...item })),
    discounts: initialDiscounts.map((item) => ({ ...item })),
    users: initialUsers.map((item) => ({ ...item })),
    sales: initialSales.map((item) => ({ ...item, items: item.items.map((line) => ({ ...line })) })),
    purchases: initialPurchases.map((item) => ({ ...item, items: item.items.map((line) => ({ ...line })) })),
    stockMovements: initialStockMovements.map((item) => ({ ...item })),
    settings: {
      storeName: 'Convenience Mart',
      phone: '',
      address: '',
      receiptHeader: '',
      receiptFooter: '',
    },
  }
}

function nextNumericId(items) {
  return Math.max(0, ...items.map((item) => Number(item.id) || 0)) + 1
}

function updateStock(products, items, multiplier) {
  return products.map((product) => {
    const quantity = items
      .filter((item) => item.productId === product.id)
      .reduce((total, item) => total + item.qty, 0)
    return quantity ? { ...product, stock: product.stock + quantity * multiplier } : product
  })
}

function createMovements(state, items, type, reference, multiplier, userId) {
  const date = new Date().toISOString()
  let id = nextNumericId(state.stockMovements)
  return items.map((item) => {
    const movement = {
      id: id++,
      productId: item.productId,
      type,
      quantity: item.qty * multiplier,
      date,
      reference,
    }
    if (userId !== undefined && userId !== null) movement.userId = userId
    return movement
  })
}

function storeReducer(state, action) {
  switch (action.type) {
    case 'add-entity': {
      const currentItems = state[action.collection]
      const item = { ...action.item, id: action.item.id ?? nextNumericId(currentItems) }
      return { ...state, [action.collection]: [...currentItems, item] }
    }
    case 'update-entity':
      return {
        ...state,
        [action.collection]: state[action.collection].map((item) => (
          item.id === action.id ? { ...item, ...action.updates, id: item.id } : item
        )),
      }
    case 'delete-entity':
      return {
        ...state,
        [action.collection]: state[action.collection].filter((item) => item.id !== action.id),
      }
    case 'update-settings':
      return { ...state, settings: { ...state.settings, ...action.updates } }
    case 'adjust-stock': {
      const product = state.products.find((item) => item.id === action.productId)
      if (!product || product.stock + action.change < 0) return state
      const movement = createMovements(
        state,
        [{ productId: product.id, qty: Math.abs(action.change) }],
        action.options.type ?? 'Adjustment',
        action.options.reference ?? 'Manual',
        Math.sign(action.change),
        action.options.userId,
      )[0]
      return {
        ...state,
        products: state.products.map((item) => (
          item.id === product.id ? { ...item, stock: item.stock + action.change } : item
        )),
        stockMovements: [...state.stockMovements, movement],
      }
    }
    case 'refund-sale': {
      const sale = state.sales.find((item) => item.id === action.saleId)
      if (!sale || sale.status === 'Refunded') return state
      const movements = createMovements(state, sale.items, 'Refund', sale.id, 1, action.userId)
      return {
        ...state,
        sales: state.sales.map((item) => (
          item.id === sale.id ? { ...item, status: 'Refunded' } : item
        )),
        products: updateStock(state.products, sale.items, 1),
        stockMovements: [...state.stockMovements, ...movements],
      }
    }
    case 'receive-purchase': {
      const purchase = state.purchases.find((item) => item.id === action.purchaseId)
      if (!purchase || purchase.status === 'Received') return state
      const movements = createMovements(state, purchase.items, 'Purchase', `PO #${purchase.id}`, 1, action.userId)
      return {
        ...state,
        purchases: state.purchases.map((item) => (
          item.id === purchase.id ? { ...item, status: 'Received' } : item
        )),
        products: updateStock(state.products, purchase.items, 1),
        stockMovements: [...state.stockMovements, ...movements],
      }
    }
    case 'add-sale': {
      const sale = action.sale
      if (state.sales.some((item) => item.id === sale.id)) return state
      const cashier = state.users.find((item) => item.id === sale.cashierId)
      if (!cashier) return state
      const quantities = new Map()
      sale.items.forEach((item) => {
        quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.qty)
      })
      const hasInsufficientStock = [...quantities.entries()].some(([productId, quantity]) => (
        (state.products.find((item) => item.id === productId)?.stock ?? -1) < quantity
      ))
      if (hasInsufficientStock) return state
      const movements = createMovements(state, sale.items, 'Sale', `Sale #${sale.id}`, -1, sale.cashierId)
      return {
        ...state,
        sales: [...state.sales, sale],
        products: updateStock(state.products, sale.items, -1),
        stockMovements: [...state.stockMovements, ...movements],
      }
    }
    default:
      return state
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, createInitialState)

  const adjustStock = useCallback((productId, change, options = {}) => {
    const product = state.products.find((item) => item.id === productId)
    if (!product) throw new Error('Product not found.')
    if (!Number.isFinite(change) || change === 0) throw new Error('Stock change must be a non-zero number.')
    if (product.stock + change < 0) throw new Error('Stock cannot be negative.')
    if (!state.users.some((item) => item.id === options.userId)) {
      throw new Error('Movement user was not found.')
    }
    dispatch({ type: 'adjust-stock', productId, change, options })
  }, [state.products, state.users])

  const refundSale = useCallback((saleId, userId) => {
    const sale = state.sales.find((item) => item.id === saleId)
    if (!sale || sale.status === 'Refunded') return false
    if (!state.users.some((item) => item.id === userId)) {
      throw new Error('Movement user was not found.')
    }
    dispatch({ type: 'refund-sale', saleId, userId })
    return true
  }, [state.sales, state.users])

  const receivePurchase = useCallback((purchaseId, userId) => {
    const purchase = state.purchases.find((item) => item.id === purchaseId)
    if (!purchase || purchase.status === 'Received') return false
    if (!state.users.some((item) => item.id === userId)) {
      throw new Error('Movement user was not found.')
    }
    dispatch({ type: 'receive-purchase', purchaseId, userId })
    return true
  }, [state.purchases, state.users])

  const addSale = useCallback((sale) => {
    if (!sale || !Array.isArray(sale.items) || sale.items.length === 0) {
      throw new Error('A sale must include at least one item.')
    }
    if (state.sales.some((item) => item.id === sale.id)) throw new Error('Sale ID already exists.')
    if (!state.users.some((item) => item.id === sale.cashierId)) {
      throw new Error('Sale cashier was not found.')
    }

    const quantities = new Map()
    sale.items.forEach((item) => {
      if (!Number.isFinite(item.qty) || item.qty <= 0) throw new Error('Sale quantities must be positive numbers.')
      if (!Number.isFinite(item.price) || item.price < 0) throw new Error('Sale prices must be non-negative numbers.')
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.qty)
    })
    quantities.forEach((quantity, productId) => {
      const product = state.products.find((item) => item.id === productId)
      if (!product) throw new Error('Sale contains an unknown product.')
      if (product.stock < quantity) throw new Error(`Not enough stock for ${product.name}.`)
    })

    const nextSale = {
      ...sale,
      id: sale.id ?? `T-${Date.now()}`,
      status: sale.status ?? 'Completed',
      date: sale.date ?? new Date().toISOString(),
    }
    dispatch({ type: 'add-sale', sale: nextSale })
    return nextSale
  }, [state.products, state.sales, state.users])

  const addEntity = useCallback((collection, item) => {
    dispatch({ type: 'add-entity', collection, item })
  }, [])
  const updateEntity = useCallback((collection, id, updates) => {
    dispatch({ type: 'update-entity', collection, id, updates })
  }, [])
  const deleteEntity = useCallback((collection, id) => {
    dispatch({ type: 'delete-entity', collection, id })
  }, [])
  const updateSettings = useCallback((updates) => {
    dispatch({ type: 'update-settings', updates })
  }, [])
  const addProduct = useCallback(async (item) => {
    const barcode = String(item.barcode ?? '').trim()
    if (state.products.some((product) => product.barcode.trim().toLowerCase() === barcode.toLowerCase())) {
      return { ok: false, error: 'A product with this barcode already exists.' }
    }

    const product = {
      ...item,
      id: nextNumericId(state.products),
      barcode,
      stock: 0,
      imageUrl: item.imageUrl ?? null,
    }
    dispatch({ type: 'add-entity', collection: 'products', item: product })
    return { ok: true, product }
  }, [state.products])
  const updateProduct = useCallback(async (id, updates) => {
    const product = state.products.find((item) => item.id === id)
    if (!product) return { ok: false, error: 'Product not found.' }

    const barcode = String(updates.barcode ?? product.barcode).trim()
    if (state.products.some((item) => (
      item.id !== id && item.barcode.trim().toLowerCase() === barcode.toLowerCase()
    ))) {
      return { ok: false, error: 'A product with this barcode already exists.' }
    }

    const safeUpdates = { ...updates, barcode }
    delete safeUpdates.stock
    dispatch({ type: 'update-entity', collection: 'products', id, updates: safeUpdates })
    return { ok: true }
  }, [state.products])
  const deleteProduct = useCallback(async (id) => {
    const hasSalesHistory = state.sales.some((sale) => sale.items.some((item) => item.productId === id))
    const hasPurchaseHistory = state.purchases.some((purchase) => purchase.items.some((item) => item.productId === id))
    const hasStockHistory = state.stockMovements.some((movement) => movement.productId === id)
    if (hasSalesHistory || hasPurchaseHistory || hasStockHistory) {
      return { ok: false, error: 'Cannot delete a product with transaction or stock history.' }
    }
    if (!state.products.some((product) => product.id === id)) {
      return { ok: false, error: 'Product not found.' }
    }

    dispatch({ type: 'delete-entity', collection: 'products', id })
    return { ok: true }
  }, [state.products, state.purchases, state.sales, state.stockMovements])

  const actions = useMemo(() => ({
    adjustStock,
    refundSale,
    receivePurchase,
    addSale,
    updateSettings,
    addCategory: (item) => addEntity('categories', item),
    updateCategory: (id, updates) => updateEntity('categories', id, updates),
    deleteCategory: (id) => deleteEntity('categories', id),
    addSupplier: (item) => addEntity('suppliers', item),
    updateSupplier: (id, updates) => updateEntity('suppliers', id, updates),
    deleteSupplier: (id) => deleteEntity('suppliers', id),
    addPurchase: (item) => addEntity('purchases', item),
    addDiscount: (item) => addEntity('discounts', item),
    updateDiscount: (id, updates) => updateEntity('discounts', id, updates),
    deleteDiscount: (id) => deleteEntity('discounts', id),
    addUser: (item) => addEntity('users', item),
    updateUser: (id, updates) => updateEntity('users', id, updates),
    deleteUser: (id) => deleteEntity('users', id),
    addProduct,
    updateProduct,
    deleteProduct,
  }), [adjustStock, refundSale, receivePurchase, addSale, updateSettings, addEntity, updateEntity, deleteEntity, addProduct, updateProduct, deleteProduct])

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// The provider and its consumer hook intentionally share this context module.
// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within a StoreProvider')
  return context
}
