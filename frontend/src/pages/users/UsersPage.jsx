import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'
import SideFormPanel from '../../components/ui/SideFormPanel.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { useAuth } from '../../context/useAuth.js'

function UsersPage() {
  const { user: currentUser } = useAuth()
  const { users, addUser, updateUser, deleteUser } = useStore()
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('cashier')
  const [editingId, setEditingId] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [tableMessage, setTableMessage] = useState('')

  const normalizedCurrentUserName = currentUser?.name.trim().toLowerCase()
  const normalizedCurrentUserRole = currentUser?.role.toLowerCase()
  const [currentUserId] = useState(() => users.find((item) => (
    item.name.trim().toLowerCase() === normalizedCurrentUserName
    && item.role.toLowerCase() === normalizedCurrentUserRole
  ))?.id)

  const normalizedSearch = search.trim().toLowerCase()
  const filteredUsers = users.filter((item) => (
    `${item.name} ${item.email}`.toLowerCase().includes(normalizedSearch)
  ))

  function isCurrentUser(item) {
    if (!currentUser) return false
    if (currentUserId !== undefined) return item.id === currentUserId
    return item.name.trim().toLowerCase() === normalizedCurrentUserName
      && item.role.toLowerCase() === normalizedCurrentUserRole
  }

  function clearForm() {
    setName('')
    setEmail('')
    setPassword('')
    setRole('cashier')
    setEditingId(null)
    setFormErrors({})
    setTableMessage('')
  }

  function handleSave(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const errors = {}
    if (!trimmedName) errors.name = 'Name is required.'
    if (!trimmedEmail) errors.email = 'Email is required.'
    else if (users.some((item) => (
      item.id !== editingId && item.email.trim().toLowerCase() === trimmedEmail.toLowerCase()
    ))) {
      errors.email = 'Email is already in use.'
    }
    if (!role) errors.role = 'Role is required.'
    if (editingId === null && !password.trim()) errors.password = 'Password is required.'
    setFormErrors(errors)
    if (Object.keys(errors).length) return

    if (editingId !== null) {
      const updates = { name: trimmedName, email: trimmedEmail, role }
      if (password.trim()) updates.password = password
      updateUser(editingId, updates)
    } else {
      addUser({ name: trimmedName, email: trimmedEmail, password, role })
    }

    clearForm()
  }

  function handleEdit(item) {
    setEditingId(item.id)
    setName(item.name)
    setEmail(item.email)
    setPassword('')
    setRole(item.role.toLowerCase())
    setFormErrors({})
    setTableMessage('')
  }

  function handleDelete(item) {
    if (isCurrentUser(item)) {
      setTableMessage('You cannot delete your own account.')
      return
    }
    setTableMessage('')
    deleteUser(item.id)
    if (editingId === item.id) clearForm()
  }

  const columns = [
    { key: 'name', header: 'Name', render: (value) => <span className="font-medium text-gray-900">{value}</span> },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Role',
      render: (value) => {
        const isAdmin = value.toLowerCase() === 'admin'
        return <Badge color={isAdmin ? 'red' : 'gray'}>{isAdmin ? 'Admin' : 'Cashier'}</Badge>
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_, item) => (
        <div className="whitespace-nowrap text-sm">
          <button type="button" className="font-medium text-red-600 hover:text-red-700" onClick={() => handleEdit(item)}>Edit</button>
          {item.role.toLowerCase() !== 'admin' && (
            <>
              <span className="px-1.5 text-gray-400">·</span>
              <button type="button" className="font-medium text-gray-500 hover:text-red-600" onClick={() => handleDelete(item)}>Delete</button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-md">
          <Input
            aria-label="Search users"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button onClick={clearForm}>Add user</Button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <DataTable
            columns={columns}
            rows={filteredUsers}
            emptyMessage="No users match your search."
          />
          {tableMessage && <p role="alert" className="px-4 pb-4 text-sm text-red-600">{tableMessage}</p>}
        </div>

        <SideFormPanel title="Add user" onSubmit={handleSave} submitLabel="Save user">
          <div className="space-y-1.5">
            <Input
              label="Name"
              name="name"
              placeholder="User name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFormErrors((errors) => ({ ...errors, name: '' }))
              }}
              required
              aria-invalid={Boolean(formErrors.name)}
              aria-describedby={formErrors.name ? 'user-name-error' : undefined}
            />
            {formErrors.name && <p id="user-name-error" role="alert" className="text-sm text-red-600">{formErrors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setFormErrors((errors) => ({ ...errors, email: '' }))
              }}
              required
              aria-invalid={Boolean(formErrors.email)}
              aria-describedby={formErrors.email ? 'user-email-error' : undefined}
            />
            {formErrors.email && <p id="user-email-error" role="alert" className="text-sm text-red-600">{formErrors.email}</p>}
          </div>
          <div className="space-y-1.5">
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder={editingId === null ? 'Password' : 'Leave blank to keep current password'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setFormErrors((errors) => ({ ...errors, password: '' }))
              }}
              required={editingId === null}
              aria-invalid={Boolean(formErrors.password)}
              aria-describedby={formErrors.password ? 'user-password-error' : undefined}
            />
            {formErrors.password && <p id="user-password-error" role="alert" className="text-sm text-red-600">{formErrors.password}</p>}
          </div>
          <div className="space-y-1.5">
            <Select
              label="Role"
              name="role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value)
                setFormErrors((errors) => ({ ...errors, role: '' }))
              }}
              required
              options={[
                { value: 'admin', label: 'Admin' },
                { value: 'cashier', label: 'Cashier' },
              ]}
              aria-invalid={Boolean(formErrors.role)}
              aria-describedby={formErrors.role ? 'user-role-error' : undefined}
            />
            {formErrors.role && <p id="user-role-error" role="alert" className="text-sm text-red-600">{formErrors.role}</p>}
          </div>
        </SideFormPanel>
      </div>
    </section>
  )
}

export default UsersPage
