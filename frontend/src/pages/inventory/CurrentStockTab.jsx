import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { useStore } from '../../context/StoreContext.jsx'

function CurrentStockTab({ products, adjustStock, user, readOnly = false }) {
  const { categories } = useStore()
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState('')
  const [change, setChange] = useState('')
  const [error, setError] = useState('')

  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 10).length
  const outOfStockCount = products.filter((product) => product.stock === 0).length

  function closeAdjustModal() {
    setIsAdjustModalOpen(false)
    setSelectedProductId('')
    setChange('')
    setError('')
  }

  function handleSave(event) {
    event.preventDefault()
    const quantityChange = Number(change)
    const selectedProduct = products.find((product) => String(product.id) === selectedProductId)
    let validationError = ''

    if (!selectedProductId) validationError = 'Select a product.'
    else if (!change.trim()) validationError = 'Enter a stock change.'
    else if (!Number.isFinite(quantityChange) || quantityChange === 0) validationError = 'Change must be a non-zero number.'
    else if (!selectedProduct) validationError = 'The selected product was not found.'
    else if (selectedProduct.stock + quantityChange < 0) validationError = 'Stock cannot be negative.'
    else if (user?.id === undefined || user?.id === null) validationError = 'Unable to identify the logged-in user.'

    setError(validationError)
    if (validationError) return

    try {
      adjustStock(selectedProduct.id, quantityChange, {
        type: 'Adjustment',
        reference: 'Manual',
        userId: user.id,
      })
      closeAdjustModal()
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Stock adjustment failed.')
    }
  }

  const columns = [
    { key: 'name', header: 'Product', render: (name) => <span className="font-medium text-gray-900">{name}</span> },
    { key: 'categoryId', header: 'Category', render: (id) => categoryNameById.get(id) ?? '—' },
    { key: 'stock', header: 'Stock' },
    {
      key: 'status',
      header: 'Status',
      render: (_, product) => {
        const status = product.stock === 0 ? 'Out' : product.stock <= 10 ? 'Low' : 'In stock'
        return <Badge color={status === 'In stock' ? 'green' : 'red'}>{status}</Badge>
      },
    },
  ]

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total items" value={products.length} />
        <StatCard title="Low stock" value={lowStockCount} />
        <StatCard title="Out of stock" value={outOfStockCount} />
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Current stock</h2>
          {!readOnly && (
            <Button
              type="button"
              onClick={() => {
                setSelectedProductId('')
                setChange('')
                setError('')
                setIsAdjustModalOpen(true)
              }}
            >
              Adjust stock
            </Button>
          )}
        </div>
        <DataTable columns={columns} rows={products} />
      </section>

      {!readOnly && (
        <Modal isOpen={isAdjustModalOpen} title="Adjust stock" onClose={closeAdjustModal}>
          <form noValidate onSubmit={handleSave} className="space-y-4">
            <Select
              label="Product"
              name="product"
              value={selectedProductId}
              onChange={(event) => {
                setSelectedProductId(event.target.value)
                setError('')
              }}
              required
              options={[
                { value: '', label: 'Select a product' },
                ...products.map((product) => ({ value: String(product.id), label: product.name })),
              ]}
            />
            <Input
              label="Change"
              name="change"
              type="number"
              step="any"
              placeholder="Enter a positive or negative number"
              value={change}
              onChange={(event) => {
                setChange(event.target.value)
                setError('')
              }}
              required
            />
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={closeAdjustModal}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default CurrentStockTab
