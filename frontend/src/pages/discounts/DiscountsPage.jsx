import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'
import SideFormPanel from '../../components/ui/SideFormPanel.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatCurrency, formatDate } from '../../utils/format.js'

function DiscountsPage() {
  const { discounts, products, addDiscount, updateDiscount, deleteDiscount } = useStore()
  const [search, setSearch] = useState('')
  const [productId, setProductId] = useState('')
  const [type, setType] = useState('Percentage')
  const [value, setValue] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')

  const normalizedSearch = search.trim().toLowerCase()
  const filteredDiscounts = discounts.filter((discount) => (
    (products.find((item) => String(item.id) === String(discount.productId))?.name ?? '')
      .toLowerCase()
      .includes(normalizedSearch)
  ))

  function clearForm() {
    setProductId('')
    setType('Percentage')
    setValue('')
    setStartDate('')
    setEndDate('')
    setEditingId(null)
    setFormError('')
  }

  function handleSave(event) {
    event.preventDefault()
    const numericValue = Number(value)
    let error = ''
    if (!productId) error = 'Product is required.'
    else if (!type) error = 'Type is required.'
    else if (!value.trim()) error = 'Value is required.'
    else if (!Number.isFinite(numericValue) || numericValue <= 0) error = 'Value must be greater than 0.'
    else if (type === 'Percentage' && numericValue > 100) error = 'Percentage cannot exceed 100.'
    else if (!startDate) error = 'Start date is required.'
    else if (!endDate) error = 'End date is required.'
    else if (endDate < startDate) error = 'End date cannot be before start date.'

    setFormError(error)
    if (error) return

    const updatedDiscount = {
      productId: Number(productId),
      type,
      value: numericValue,
      startDate,
      endDate,
    }

    if (editingId !== null) {
      updateDiscount(editingId, updatedDiscount)
    } else {
      addDiscount(updatedDiscount)
    }

    clearForm()
  }

  function handleEdit(discount) {
    setEditingId(discount.id)
    setProductId(String(discount.productId))
    setType(discount.type)
    setValue(String(discount.value))
    setStartDate(discount.startDate)
    setEndDate(discount.endDate)
    setFormError('')
  }

  function handleDelete(id) {
    deleteDiscount(id)
    if (editingId === id) clearForm()
  }

  function getStatus(discount) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const starts = new Date(`${discount.startDate}T00:00:00`)
    const ends = new Date(`${discount.endDate}T00:00:00`)
    return today >= starts && today <= ends ? 'Active' : 'Inactive'
  }

  function formatDiscountDate(date) {
    const [month, day, year] = formatDate(date).replace(',', '').split(' ')
    return `${day.padStart(2, '0')} ${month} ${year}`
  }

  const columns = [
    {
      key: 'productId',
      header: 'Product',
      render: (id) => products.find((item) => String(item.id) === String(id))?.name ?? '—',
    },
    { key: 'type', header: 'Type' },
    {
      key: 'value',
      header: 'Value',
      render: (discountValue, discount) => (
        discount.type === 'Percentage' ? `${discountValue}%` : formatCurrency(discountValue)
      ),
    },
    { key: 'startDate', header: 'Starts', render: (date) => formatDiscountDate(date) },
    { key: 'endDate', header: 'Ends', render: (date) => formatDiscountDate(date) },
    {
      key: 'status',
      header: 'Status',
      render: (_, discount) => {
        const status = getStatus(discount)
        return <Badge color={status === 'Active' ? 'green' : 'gray'}>{status}</Badge>
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_, discount) => (
        <div className="whitespace-nowrap text-sm">
          <button type="button" className="font-medium text-red-600 hover:text-red-700" onClick={() => handleEdit(discount)}>Edit</button>
          <span className="px-1.5 text-gray-400">·</span>
          <button type="button" className="font-medium text-gray-500 hover:text-red-600" onClick={() => handleDelete(discount.id)}>Delete</button>
        </div>
      ),
    },
  ]

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-md">
          <Input
            aria-label="Search discounts by product"
            placeholder="Search by product..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button onClick={clearForm}>Add discount</Button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <DataTable
            columns={columns}
            rows={filteredDiscounts}
            emptyMessage="No discounts match your search."
          />
        </div>

        <div>
          <SideFormPanel title="Add discount" onSubmit={handleSave} submitLabel="Save discount">
            <Select
              label="Product"
              name="productId"
              value={productId}
              onChange={(event) => {
                setProductId(event.target.value)
                setFormError('')
              }}
              aria-required="true"
              options={[
                { value: '', label: 'Select a product' },
                ...products.map((item) => ({ value: String(item.id), label: item.name })),
              ]}
            />
            <Select
              label="Type"
              name="type"
              value={type}
              onChange={(event) => {
                setType(event.target.value)
                setFormError('')
              }}
              aria-required="true"
              options={[
                { value: 'Percentage', label: 'Percentage' },
                { value: 'Fixed amount', label: 'Fixed amount' },
              ]}
            />
            <Input
              label="Value"
              name="value"
              type="number"
              step="any"
              placeholder="Enter value"
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setFormError('')
              }}
              aria-required="true"
            />
            <Input
              label="Starts"
              name="startDate"
              type="date"
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value)
                setFormError('')
              }}
              aria-required="true"
            />
            <Input
              label="Ends"
              name="endDate"
              type="date"
              value={endDate}
              onChange={(event) => {
                setEndDate(event.target.value)
                setFormError('')
              }}
              aria-required="true"
            />
          </SideFormPanel>
          {formError && <p role="alert" className="mt-2 text-sm text-red-600">{formError}</p>}
        </div>
      </div>
    </section>
  )
}

export default DiscountsPage
