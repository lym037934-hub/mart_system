import { Navigate, useNavigate } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Input from '../../components/ui/Input.jsx'
import { useAuth } from '../../context/useAuth.js'
import { useStore } from '../../context/StoreContext.jsx'

function LoginPage() {
  const { user, login, syncUsers } = useAuth()
  const { users } = useStore()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState(false)

  useEffect(() => {
    syncUsers(users)
  }, [syncUsers, users])

  if (user) return <Navigate to="/dashboard" replace />

  function handleSubmit(event) {
    event.preventDefault()
    syncUsers(users)
    if (!login(identifier, password)) {
      setLoginError(true)
      return
    }
    setLoginError(false)
    navigate('/dashboard', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
      <Card className="w-full max-w-md p-8">
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 text-white"><Store size={24} /></span>
          <h1 className="text-2xl font-bold text-gray-900">Convenience Mart</h1>
          <p className="mt-2 text-sm text-gray-500">Sign in to manage your store</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Username or email"
            name="identifier"
            placeholder="admin@mart.com"
            autoComplete="username"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value)
              setLoginError(false)
            }}
            required
          />
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">Password</label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setLoginError(false)
                }}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-16 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-3 text-sm font-medium text-gray-500 hover:text-gray-800"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {loginError && <p role="alert" className="text-sm text-red-600">Invalid username or password.</p>}
          </div>
          <Button type="submit" className="w-full">Login</Button>
        </form>
      </Card>
    </main>
  )
}

export default LoginPage
