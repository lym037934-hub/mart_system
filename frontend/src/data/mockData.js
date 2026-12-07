export const categories = [
  { id: 1, name: 'Beverages', description: 'Drinks and refreshments', productCount: 18, status: 'Active' },
  { id: 2, name: 'Snacks', description: 'Chips, sweets, and quick bites', productCount: 24, status: 'Active' },
  { id: 3, name: 'Household', description: 'Daily household essentials', productCount: 12, status: 'Active' },
  { id: 4, name: 'Dairy', description: 'Milk and chilled products', productCount: 9, status: 'Active' },
  { id: 5, name: 'Drinks', description: 'Bottled drinks and refreshments', productCount: 2, status: 'Active' },
  { id: 6, name: 'Food', description: 'Packaged food and pantry items', productCount: 1, status: 'Active' },
  { id: 7, name: 'Bakery', description: 'Fresh baked goods', productCount: 1, status: 'Active' },
]

export const products = [
  { id: 1, barcode: '8850001', name: 'Mineral Water 500ml', categoryId: 5, supplierId: 2, costPrice: 0.25, sellingPrice: 0.5, stock: 4, imageUrl: null },
  { id: 2, barcode: '8850002', name: 'Instant Noodles', categoryId: 6, supplierId: 1, costPrice: 0.5, sellingPrice: 0.8, stock: 58, imageUrl: null },
  { id: 3, barcode: '8850003', name: 'Milk 1L', categoryId: 4, supplierId: 1, costPrice: 1, sellingPrice: 1.9, stock: 0, imageUrl: null },
  { id: 4, barcode: '8850004', name: 'Potato Chips', categoryId: 2, supplierId: 1, costPrice: 0.6, sellingPrice: 1.2, stock: 36, imageUrl: null },
  { id: 5, barcode: '8850005', name: 'Cola Can', categoryId: 5, supplierId: 2, costPrice: 0.5, sellingPrice: 0.9, stock: 120, imageUrl: null },
  { id: 6, barcode: '8850006', name: 'Bread Loaf', categoryId: 7, supplierId: 1, costPrice: 0.9, sellingPrice: 1.5, stock: 25, imageUrl: null },
]

export const suppliers = [
  { id: 1, name: 'Fresh Foods Wholesale', contact: 'Maya Chen', phone: '(555) 010-2401', email: 'orders@freshfoods.example', address: '12 Market Street', status: 'Active' },
  { id: 2, name: 'Daily Drinks Co.', contact: 'Noah Smith', phone: '(555) 010-2402', email: 'sales@dailydrinks.example', address: '8 River Road', status: 'Active' },
  { id: 3, name: 'Home Essentials Ltd.', contact: 'Ava Patel', phone: '(555) 010-2403', email: 'hello@homeessentials.example', address: '25 Central Avenue', status: 'Active' },
]

export const discounts = [
  { id: 1, productId: 3, type: 'Percentage', value: 10, startDate: '2026-12-01', endDate: '2026-12-31' },
  { id: 2, productId: 5, type: 'Percentage', value: 5, startDate: '2026-12-01', endDate: '2026-12-15' },
  { id: 3, productId: 6, type: 'Fixed amount', value: 0.2, startDate: '2026-11-01', endDate: '2026-11-30' },
]

export const users = [
  { id: 1, name: 'Admin', email: 'admin@mart.com', password: '123456', role: 'admin' },
  { id: 2, name: 'Sokha', email: 'sokha@mart.com', password: '123456', role: 'cashier' },
  { id: 3, name: 'Dara', email: 'dara@mart.com', password: '123456', role: 'cashier' },
]

export const sales = [
  {
    id: 'T-1044',
    date: '2025-02-14T10:42:00',
    cashierId: 2,
    payment: 'Cash',
    items: [
      { productId: 3, qty: 2, price: 1.9 },
      { productId: 5, qty: 3, price: 0.9 },
      { productId: 6, qty: 2, price: 1.5 },
      { productId: 4, qty: 1, price: 1.2 },
      { productId: 2, qty: 4, price: 0.8 },
    ],
    subtotal: 13.9,
    discount: 1.4,
    total: 12.5,
    status: 'Completed',
  },
  {
    id: 'T-1041',
    date: '2025-02-14T10:18:00',
    cashierId: 3,
    payment: 'Card',
    items: [
      { productId: 6, qty: 4, price: 1.5 },
      { productId: 2, qty: 1, price: 0.8 },
      { productId: 5, qty: 1, price: 0.9 },
      { productId: 1, qty: 1, price: 0.5 },
    ],
    subtotal: 8.2,
    discount: 0,
    total: 8.2,
    status: 'Completed',
  },
  {
    id: 'T-1037',
    date: '2025-02-14T09:55:00',
    cashierId: 2,
    payment: 'Cash',
    items: [
      { productId: 2, qty: 3, price: 0.8 },
      { productId: 3, qty: 5, price: 1.9 },
      { productId: 6, qty: 6, price: 1.5 },
      { productId: 5, qty: 4, price: 0.9 },
      { productId: 1, qty: 2, price: 0.5 },
    ],
    subtotal: 25.5,
    discount: 1.6,
    total: 23.9,
    status: 'Completed',
  },
  {
    id: 'T-1033',
    date: '2025-02-13T10:15:00',
    cashierId: 3,
    payment: 'QR',
    items: [{ productId: 5, qty: 6, price: 0.9 }],
    subtotal: 5.4,
    discount: 0,
    total: 5.4,
    status: 'Completed',
  },
]

export const purchases = [
  {
    id: 'P-210',
    supplier: 'Supplier A',
    date: '2025-02-15',
    items: [
      { productId: 1, qty: 48, cost: 0.25 },
      { productId: 5, qty: 48, cost: 0.625 },
    ],
    total: 42,
    status: 'Pending',
  },
  {
    id: 'P-209',
    supplier: 'Supplier B',
    date: '2025-02-14',
    items: [
      { productId: 6, qty: 50, cost: 0.9 },
      { productId: 4, qty: 50, cost: 0.6 },
      { productId: 2, qty: 50, cost: 0.5 },
      { productId: 5, qty: 37, cost: 0.5 },
    ],
    total: 118.5,
    status: 'Received',
  },
  {
    id: 'P-208',
    supplier: 'Supplier A',
    date: '2025-02-13',
    items: [
      { productId: 1, qty: 100, cost: 0.25 },
      { productId: 5, qty: 50, cost: 0.5 },
      { productId: 3, qty: 12, cost: 1 },
      { productId: 2, qty: 28, cost: 0.5 },
    ],
    total: 76,
    status: 'Received',
  },
]

export const stockMovements = [
  { id: 4, productId: 3, type: 'Sale', quantity: -2, date: '2026-12-04T10:42:00', reference: 'Sale #T-1044', userId: 2 },
  { id: 5, productId: 4, type: 'Adjustment', quantity: -1, date: '2026-12-03T17:30:00', reference: 'Manual', userId: 1 },
  { id: 6, productId: 2, type: 'Sale', quantity: -3, date: '2026-12-03T15:02:00', reference: 'Sale #T-1037', userId: 2 },
  { id: 2, productId: 4, type: 'Sale', quantity: -2, date: '2025-02-14', reference: 'T-1037', userId: 2 },
  { id: 1, productId: 1, type: 'Stock in', quantity: 24, date: '2025-02-14', reference: 'P-208' },
  { id: 3, productId: 3, type: 'Stock in', quantity: 12, date: '2025-02-13', reference: 'P-208' },
]
