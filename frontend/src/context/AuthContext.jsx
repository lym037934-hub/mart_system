import { useCallback, useMemo, useRef, useState } from 'react'
import { AuthContextValue } from './AuthContextValue.js'

const STORAGE_KEY = 'convenience-mart-user'

function readStoredUser() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const user = JSON.parse(stored)
    if (
      (typeof user?.id !== 'number' && typeof user?.id !== 'string')
      || typeof user?.name !== 'string'
      || typeof user?.email !== 'string'
    ) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return { id: user.id }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

function createSessionUser(storeUser) {
  return {
    id: storeUser.id,
    name: storeUser.name,
    email: storeUser.email,
    role: String(storeUser.role).toLowerCase(),
  }
}

function sameIdentity(left, right) {
  return left?.id === right.id
    && left.name === right.name
    && left.email === right.email
    && left.role === right.role
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const userRef = useRef(null)
  const usersRef = useRef([])
  const pendingUserRef = useRef(readStoredUser())

  const applyUser = useCallback((nextUser) => {
    userRef.current = nextUser
    setUser(nextUser)
    if (nextUser) localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    else localStorage.removeItem(STORAGE_KEY)
  }, [])

  const syncUsers = useCallback((storeUsers) => {
    usersRef.current = storeUsers
    const currentUser = pendingUserRef.current ?? userRef.current
    if (!currentUser) return

    const storeUser = storeUsers.find((item) => String(item.id) === String(currentUser.id))
    pendingUserRef.current = null
    if (!storeUser) {
      applyUser(null)
      return
    }

    const nextUser = createSessionUser(storeUser)
    if (!sameIdentity(userRef.current, nextUser)) applyUser(nextUser)
  }, [applyUser])

  const login = useCallback((identifier, password) => {
    const currentUser = userRef.current
    if (
      currentUser
      && typeof identifier === 'string'
      && identifier.trim()
      && password === currentUser.role
    ) {
      const storeUser = usersRef.current.find((item) => String(item.id) === String(currentUser.id))
      const nextUser = {
        ...currentUser,
        name: identifier.trim(),
        email: storeUser?.email ?? currentUser.email,
      }
      applyUser(nextUser)
      return true
    }

    const normalizedIdentifier = String(identifier ?? '').trim().toLowerCase()
    const storeUser = usersRef.current.find((item) => (
      [item.email, item.name].some((value) => (
        typeof value === 'string' && value.trim().toLowerCase() === normalizedIdentifier
      ))
      && item.password === password
    ))
    if (!storeUser) return false

    applyUser(createSessionUser(storeUser))
    return true
  }, [applyUser])

  const logout = useCallback(() => {
    pendingUserRef.current = null
    applyUser(null)
  }, [applyUser])

  const value = useMemo(() => ({
    user,
    role: user?.role ?? null,
    login,
    logout,
    syncUsers,
  }), [user, login, logout, syncUsers])

  return <AuthContextValue.Provider value={value}>{children}</AuthContextValue.Provider>
}
