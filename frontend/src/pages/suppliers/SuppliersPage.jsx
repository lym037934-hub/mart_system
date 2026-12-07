import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import SideFormPanel from '../../components/ui/SideFormPanel.jsx'
import { useStore } from '../../context/StoreContext.jsx'

function SuppliersPage() {
  const { purchases, suppliers, addSupplier, updateSupplier, deleteSupplier } = useStore()
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [deleteMessage, setDeleteMessage] = useState('')

  const normalizedSearch = search.trim().toLowerCase()
  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(normalizedSearch),
  )

  function clearForm() {
    setName('')
    setPhone('')
    setAddress('')
    setEditingId(null)
    setFormErrors({})
    setDeleteMessage('')
  }

  function handleSave(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const errors = {}
    if (!trimmedName) errors.name = 'Name is required.'
    if (!trimmedPhone) errors.phone = 'Phone is required.'
    setFormErrors(errors)
    if (Object.keys(errors).length) return

    if (editingId !== null) {
      updateSupplier(editingId, { name: trimmedName, phone: trimmedPhone, address: address.trim() })
    } else {
      addSupplier({ name: trimmedName, phone: trimmedPhone, address: address.trim() })
    }

    clearForm()
  }

  function handleEdit(supplier) {
    setEditingId(supplier.id)
    setName(supplier.name)
    setPhone(supplier.phone)
    setAddress(supplier.address ?? '')
    setFormErrors({})
    setDeleteMessage('')
  }

  function handleDelete(id) {
    const supplier = suppliers.find((item) => item.id === id)
    if (!supplier) return

    const purchaseCount = purchases.filter((purchase) => purchase.supplier === supplier.name).length
    if (purchaseCount > 0) {
      const orderLabel = purchaseCount === 1 ? 'purchase order' : 'purchase orders'
      setDeleteMessage(`Cannot delete: ${supplier.name} has ${purchaseCount} ${orderLabel}.`)
      return
    }

    setDeleteMessage('')
    deleteSupplier(id)
    if (editingId === id) clearForm()
  }

  const columns = [
    { key: 'name', header: 'Name', render: (value) => <span className="font-medium text-gray-900">{value}</span> },
    { key: 'phone', header: 'Phone' },
    { key: 'address', header: 'Address', render: (value) => value || '—' },
    {
      key: 'actions',
      header: 'Actions',
      render: (_, supplier) => (
        <div className="whitespace-nowrap text-sm">
          <button type="button" className="font-medium text-red-600 hover:text-red-700" onClick={() => handleEdit(supplier)}>Edit</button>
          <span className="px-1.5 text-gray-400">·</span>
          <button type="button" className="font-medium text-gray-500 hover:text-red-600" onClick={() => handleDelete(supplier.id)}>Delete</button>
        </div>
      ),
    },
  ]

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-md">
          <Input
            aria-label="Search suppliers"
            placeholder="Search suppliers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button onClick={clearForm}>Add supplier</Button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <DataTable
            columns={columns}
            rows={filteredSuppliers}
            emptyMessage="No suppliers match your search."
          />
          {deleteMessage && <p role="alert" className="px-4 pb-4 text-sm text-red-600">{deleteMessage}</p>}
        </div>

        <SideFormPanel title="Add supplier" onSubmit={handleSave} submitLabel="Save supplier">
          <div className="space-y-1.5">
            <Input
              label="Name"
              name="name"
              placeholder="Supplier name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFormErrors((currentErrors) => ({ ...currentErrors, name: '' }))
              }}
              required
              aria-invalid={Boolean(formErrors.name)}
              aria-describedby={formErrors.name ? 'supplier-name-error' : undefined}
            />
            {formErrors.name && <p id="supplier-name-error" role="alert" className="text-sm text-red-600">{formErrors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Input
              label="Phone"
              name="phone"
              type="tel"
              placeholder="Phone number"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value)
                setFormErrors((currentErrors) => ({ ...currentErrors, phone: '' }))
              }}
              required
              aria-invalid={Boolean(formErrors.phone)}
              aria-describedby={formErrors.phone ? 'supplier-phone-error' : undefined}
            />
            {formErrors.phone && <p id="supplier-phone-error" role="alert" className="text-sm text-red-600">{formErrors.phone}</p>}
          </div>
          <Input
            label="Address"
            name="address"
            placeholder="Supplier address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </SideFormPanel>
      </div>
    </section>
  )
}

export default SuppliersPage
