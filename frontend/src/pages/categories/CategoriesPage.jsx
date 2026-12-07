import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import SideFormPanel from '../../components/ui/SideFormPanel.jsx'
import { useStore } from '../../context/StoreContext.jsx'

function CategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore()
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [nameError, setNameError] = useState('')
  const [deleteMessage, setDeleteMessage] = useState('')

  const normalizedSearch = search.trim().toLowerCase()
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(normalizedSearch),
  )

  function clearForm() {
    setName('')
    setDescription('')
    setEditingId(null)
    setNameError('')
    setDeleteMessage('')
  }

  function handleSave(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Name is required.')
      return
    }

    if (editingId !== null) {
      updateCategory(editingId, { name: trimmedName, description: description.trim() })
    } else {
      addCategory({
        name: trimmedName,
        description: description.trim(),
        productCount: 0,
        status: 'Active',
      })
    }

    clearForm()
  }

  function handleEdit(category) {
    setEditingId(category.id)
    setName(category.name)
    setDescription(category.description)
    setNameError('')
    setDeleteMessage('')
  }

  function handleDelete(id) {
    const category = categories.find((item) => item.id === id)
    if (!category) return

    const productCount = products.filter((product) => product.categoryId === category.id).length
    if (productCount > 0) {
      const productLabel = productCount === 1 ? 'product uses' : 'products use'
      setDeleteMessage(`Cannot delete: ${productCount} ${productLabel} this category.`)
      return
    }

    setDeleteMessage('')
    deleteCategory(id)
    if (editingId === id) clearForm()
  }

  const columns = [
    { key: 'name', header: 'Name', render: (value) => <span className="font-medium text-gray-900">{value}</span> },
    { key: 'description', header: 'Description' },
    {
      key: 'products',
      header: 'Products',
      render: (_, category) => products.filter((product) => product.categoryId === category.id).length,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_, category) => (
        <div className="whitespace-nowrap text-sm">
          <button type="button" className="font-medium text-red-600 hover:text-red-700" onClick={() => handleEdit(category)}>Edit</button>
          <span className="px-1.5 text-gray-400">·</span>
          <button type="button" className="font-medium text-gray-500 hover:text-red-600" onClick={() => handleDelete(category.id)}>Delete</button>
        </div>
      ),
    },
  ]

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-md">
          <Input
            aria-label="Search categories"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <DataTable
            columns={columns}
            rows={filteredCategories}
            emptyMessage="No categories match your search."
          />
          {deleteMessage && <p role="alert" className="px-4 pb-4 text-sm text-red-600">{deleteMessage}</p>}
        </div>

        <SideFormPanel
          title={editingId !== null ? 'Edit category' : 'Add category'}
          onSubmit={handleSave}
          submitLabel={editingId !== null ? 'Save changes' : 'Save category'}
        >
          <div className="space-y-1.5">
            <Input
              label="Name"
              name="name"
              placeholder="Category name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setNameError('')
              }}
              required
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'category-name-error' : undefined}
            />
            {nameError && <p id="category-name-error" role="alert" className="text-sm text-red-600">{nameError}</p>}
          </div>
          <label htmlFor="category-description" className="block space-y-1.5">
            <span className="text-sm font-medium text-gray-700">Description</span>
            <textarea
              id="category-description"
              name="description"
              placeholder="Category description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </label>
          {editingId !== null && (
            <Button type="button" variant="secondary" className="w-full" onClick={clearForm}>
              Cancel editing
            </Button>
          )}
        </SideFormPanel>
      </div>
    </section>
  )
}

export default CategoriesPage
