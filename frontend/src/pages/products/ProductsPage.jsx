import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { useAuth } from '../../context/useAuth.js'
import { formatCurrency } from '../../utils/format.js'
import ProductForm from './ProductForm.jsx'

function ProductsPage() {
  const {
    products,
    categories,
    suppliers,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useStore()
  const { role } = useAuth()
  const canManageProducts = role === 'admin'
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('All categories')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [productToDelete, setProductToDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
  const supplierNameById = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]))
  const normalizedSearch = search.trim().toLowerCase()
  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.barcode}`.toLowerCase().includes(normalizedSearch)
    const matchesCategory = categoryId === 'All categories' || String(product.categoryId) === categoryId
    return matchesSearch && matchesCategory
  })

  function closeProductForm() {
    setIsFormOpen(false)
    setEditingProduct(null)
  }

  function openCreateForm() {
    setSuccessMessage('')
    setEditingProduct(null)
    setIsFormOpen(true)
  }

  function openEditForm(product) {
    setSuccessMessage('')
    setEditingProduct(product)
    setIsFormOpen(true)
  }

  async function saveProduct(productData) {
    return editingProduct
      ? updateProduct(editingProduct.id, productData)
      : addProduct(productData)
  }

  function handleProductSaved() {
    setSuccessMessage(editingProduct ? 'Product updated successfully.' : 'Product added successfully.')
    closeProductForm()
  }

  function openDeleteModal(product) {
    setSuccessMessage('')
    setDeleteError('')
    setProductToDelete(product)
  }

  function closeDeleteModal() {
    if (isDeleting) return
    setProductToDelete(null)
    setDeleteError('')
  }

  async function confirmDelete() {
    if (!productToDelete) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      const result = await deleteProduct(productToDelete.id)
      if (!result.ok) {
        setDeleteError(result.error || 'Could not delete product.')
        return
      }
      setSuccessMessage('Product deleted successfully.')
      setProductToDelete(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete product.')
    } finally {
      setIsDeleting(false)
    }
  }

  const columns = [
    {
      key: 'imageUrl',
      header: 'Image',
      render: (imageUrl, product) => (
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
          {imageUrl
            ? <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
            : <ImageIcon size={18} aria-label="No product image" className="text-gray-400" />}
        </div>
      ),
    },
    { key: 'barcode', header: 'Barcode' },
    { key: 'name', header: 'Name', render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: 'categoryId', header: 'Category', render: (id) => categoryNameById.get(id) ?? '—' },
    { key: 'supplierId', header: 'Supplier', render: (id) => (id ? supplierNameById.get(id) ?? '—' : '—') },
    ...(canManageProducts ? [{
      key: 'costPrice',
      header: 'Cost',
      render: (price) => formatCurrency(price),
    }] : []),
    { key: 'sellingPrice', header: 'Price', render: (price) => formatCurrency(price) },
    { key: 'stock', header: 'Stock', render: (stock) => `${stock} units` },
    {
      key: 'status',
      header: 'Status',
      render: (_, product) => {
        const status = product.stock === 0 ? 'Out' : product.stock <= 10 ? 'Low' : 'In stock'
        const color = status === 'Out' ? 'red' : status === 'Low' ? 'amber' : 'green'
        return <Badge color={color}>{status}</Badge>
      },
    },
    ...(canManageProducts ? [{
      key: 'actions',
      header: 'Actions',
      render: (_, product) => (
        <div className="flex items-center gap-1 whitespace-nowrap">
          <Button
            type="button"
            variant="subtle"
            className="px-2.5 py-1.5 text-xs"
            onClick={() => openEditForm(product)}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="subtle"
            className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
            onClick={() => openDeleteModal(product)}
          >
            Delete
          </Button>
        </div>
      ),
    }] : []),
  ]

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your products and stock levels.</p>
        </div>
        {canManageProducts && <Button onClick={openCreateForm}>Add product</Button>}
      </div>

      {successMessage && (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </p>
      )}

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <Input
            aria-label="Search products"
            placeholder="Search by name or barcode..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="All categories">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>{category.name}</option>
            ))}
          </Select>
        </div>

        {filteredProducts.length > 0 ? (
          <DataTable columns={columns} rows={filteredProducts} />
        ) : (
          <div className="rounded-lg border border-dashed border-gray-200 px-4 py-10 text-center">
            <p className="text-sm font-medium text-gray-700">No products found</p>
            <Button
              type="button"
              variant="secondary"
              className="mt-3"
              onClick={() => {
                setSearch('')
                setCategoryId('All categories')
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {isFormOpen && (
        <Modal
          isOpen
          title={editingProduct ? 'Edit product' : 'Add product'}
          onClose={closeProductForm}
          className="max-w-2xl"
        >
          <ProductForm
            key={editingProduct?.id ?? 'new-product'}
            product={editingProduct}
            products={products}
            categories={categories}
            suppliers={suppliers}
            onSave={saveProduct}
            onSaved={handleProductSaved}
            onCancel={closeProductForm}
          />
        </Modal>
      )}

      {productToDelete && (
        <Modal
          isOpen
          title="Delete product"
          onClose={closeDeleteModal}
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Delete <span className="font-semibold text-gray-900">{productToDelete.name}</span>? This cannot be undone.
            </p>
            {deleteError && <p role="alert" className="text-sm text-red-600">{deleteError}</p>}
            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={closeDeleteModal} disabled={isDeleting}>Cancel</Button>
              <Button type="button" onClick={confirmDelete} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default ProductsPage
