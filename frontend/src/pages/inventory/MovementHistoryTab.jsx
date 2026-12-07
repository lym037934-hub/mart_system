import { useState } from 'react'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatDate } from '../../utils/format.js'

function MovementHistoryTab({ movements }) {
  const { products, users } = useStore()
  const [typeFilter, setTypeFilter] = useState('All types')
  const [dateFilter, setDateFilter] = useState('')
  const productNameById = new Map(products.map((product) => [product.id, product.name]))
  const userNameById = new Map(users.map((user) => [user.id, user.name]))

  const filteredMovements = [...movements]
    .filter((movement) => (
      typeFilter === 'All types'
      || movement.type === typeFilter
      || (typeFilter === 'Purchase' && movement.type === 'Stock in')
    ))
    .filter((movement) => !dateFilter || movement.date.slice(0, 10) === dateFilter)
    .sort((left, right) => (
      new Date(right.date).getTime() - new Date(left.date).getTime()
      || Number(right.id) - Number(left.id)
    ))

  const columns = [
    { key: 'date', header: 'Date', render: (date) => formatDate(date) },
    {
      key: 'product',
      header: 'Product',
      render: (_, movement) => productNameById.get(movement.productId) ?? movement.product ?? 'Unknown product',
    },
    { key: 'type', header: 'Type', render: (type) => type === 'Stock in' ? 'Purchase' : type },
    {
      key: 'quantity',
      header: 'Change',
      render: (quantity) => (
        <span className={`font-medium ${quantity > 0 ? 'text-green-600' : quantity < 0 ? 'text-red-600' : 'text-gray-700'}`}>
          {quantity > 0 ? `+${quantity}` : quantity}
        </span>
      ),
    },
    { key: 'reference', header: 'Reference' },
    {
      key: 'user',
      header: 'User',
      render: (_, movement) => userNameById.get(movement.userId) ?? '—',
    },
  ]

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Type"
          name="movement-type"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          options={[
            { value: 'All types', label: 'All types' },
            { value: 'Sale', label: 'Sale' },
            { value: 'Purchase', label: 'Purchase' },
            { value: 'Adjustment', label: 'Adjustment' },
            { value: 'Refund', label: 'Refund' },
          ]}
        />
        <Input
          label="Date"
          name="movement-date"
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Movement history</h2>
        </div>
        <DataTable
          columns={columns}
          rows={filteredMovements}
          emptyMessage="No movements match the selected filters."
        />
      </section>
    </div>
  )
}

export default MovementHistoryTab
