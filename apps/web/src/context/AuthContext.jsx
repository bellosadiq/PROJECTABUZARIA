import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'

const TOKEN_STORAGE_KEY = 'srms-auth-token'
const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() =>
    window.localStorage.getItem(TOKEN_STORAGE_KEY),
  )
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(token))
  const [isPending, startTransition] = useTransition()
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    async function bootstrapAuth() {
      if (!token) {
        setIsBootstrapping(false)
        return
      }

      try {
        const payload = await apiRequest('/auth/me', {
          headers: getAuthHeaders(token),
        })

        if (mountedRef.current) {
          startTransition(() => {
            setUser(payload.user)
            setIsBootstrapping(false)
          })
        }
      } catch {
        if (mountedRef.current) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY)
          startTransition(() => {
            setToken(null)
            setUser(null)
            setIsBootstrapping(false)
          })
        }
      }
    }

    bootstrapAuth()
  }, [token])

  async function login(credentials) {
    const payload = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    window.localStorage.setItem(TOKEN_STORAGE_KEY, payload.token)
    setToken(payload.token)
    setUser(payload.user)

    return payload.user
  }

  async function logout() {
    try {
      if (token) {
        await apiRequest('/auth/logout', {
          method: 'POST',
          headers: getAuthHeaders(token),
        })
      }
    } catch {
      // Local sign-out should still succeed even if the API call fails.
    }

    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: Boolean(user && token),
        isBootstrapping,
        isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

function useAuth() {
  const value = useContext(AuthContext)

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return value
}

export { AuthProvider, useAuth }
