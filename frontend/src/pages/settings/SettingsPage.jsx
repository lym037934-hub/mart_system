import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Input from '../../components/ui/Input.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useStore } from '../../context/StoreContext.jsx'

function SettingsPage() {
  const { user: currentUser } = useAuth()
  const { settings, users, updateSettings, updateUser } = useStore()
  const [storeForm, setStoreForm] = useState(() => ({ ...settings }))
  const [storeError, setStoreError] = useState('')
  const [storeSaved, setStoreSaved] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState(false)

  function handleStoreSave(event) {
    event.preventDefault()
    const trimmedStoreName = storeForm.storeName.trim()
    if (!trimmedStoreName) {
      setStoreError('Store name is required.')
      setStoreSaved(false)
      return
    }

    const updatedSettings = { ...storeForm, storeName: trimmedStoreName }
    updateSettings(updatedSettings)
    setStoreForm(updatedSettings)
    setStoreError('')
    setStoreSaved(true)
  }

  function handlePasswordUpdate(event) {
    event.preventDefault()
    const normalizedName = currentUser?.name.trim().toLowerCase()
    const normalizedRole = currentUser?.role.toLowerCase()
    const account = users.find((item) => (
      item.name.trim().toLowerCase() === normalizedName
      && item.role.toLowerCase() === normalizedRole
    ))
    let error = ''

    if (!account) {
      error = 'Could not find your account in the user store.'
    } else if (typeof account.password !== 'string' || !account.password) {
      error = 'No password is stored for this account. Set one from Users first.'
    } else if (!currentPassword) {
      error = 'Current password is required.'
    } else if (currentPassword !== account.password) {
      error = 'Current password is incorrect.'
    } else if (newPassword.length < 6) {
      error = 'New password must be at least 6 characters.'
    } else if (newPassword === account.password) {
      error = 'New password must differ from the current password.'
    }

    setCurrentPassword('')
    setNewPassword('')
    setPasswordError(Boolean(error))
    if (error) {
      setPasswordMessage(error)
      return
    }

    updateUser(account.id, { password: newPassword })
    setPasswordMessage('Password updated.')
  }

  function updateStoreField(field, value) {
    setStoreForm((previous) => ({ ...previous, [field]: value }))
    setStoreError('')
    setStoreSaved(false)
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Card>
        <h1 className="mb-5 text-lg font-semibold text-gray-900">Store information</h1>
        <form onSubmit={handleStoreSave} className="space-y-4">
          <Input
            label="Store name"
            name="storeName"
            value={storeForm.storeName}
            onChange={(event) => updateStoreField('storeName', event.target.value)}
            required
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            value={storeForm.phone}
            onChange={(event) => updateStoreField('phone', event.target.value)}
          />
          <Input
            label="Address"
            name="address"
            value={storeForm.address}
            onChange={(event) => updateStoreField('address', event.target.value)}
          />
          {storeError && <p role="alert" className="text-sm text-red-600">{storeError}</p>}
          {storeSaved && <p role="status" className="text-sm text-green-700">Saved</p>}
          <div className="pt-2">
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Receipt</h2>
        <div className="space-y-4">
          <Input
            label="Header text"
            name="receiptHeader"
            value={storeForm.receiptHeader}
            onChange={(event) => updateStoreField('receiptHeader', event.target.value)}
            placeholder="Optional receipt header"
          />
          <Input
            label="Footer text"
            name="receiptFooter"
            value={storeForm.receiptFooter}
            onChange={(event) => updateStoreField('receiptFooter', event.target.value)}
            placeholder="Optional receipt footer"
          />
        </div>

        <div className="mt-6 border-t border-gray-100 pt-5">
          <h3 className="mb-4 text-base font-semibold text-gray-900">Change password</h3>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <Input
              label="Current password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value)
                setPasswordMessage('')
              }}
              required
            />
            <Input
              label="New password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value)
                setPasswordMessage('')
              }}
              required
            />
            {passwordMessage && (
              <p role={passwordError ? 'alert' : 'status'} className={`text-sm ${passwordError ? 'text-red-600' : 'text-green-700'}`}>
                {passwordMessage}
              </p>
            )}
            <div className="pt-2">
              <Button type="submit">Update password</Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}

export default SettingsPage
