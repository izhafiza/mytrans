import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User } from '../types'
import axiosInstance from '../lib/axios'

const TOKEN_KEY = 'tempahan_token'

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

/**
 * AuthProvider — menyediakan maklumat pengguna ke seluruh aplikasi.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_KEY)
  )
  const [isLoading, setIsLoading] = useState(true)

  // Semak sesi semasa pada permulaan aplikasi
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      if (storedToken) {
        try {
          const response = await axiosInstance.get('/auth/me')
          setUser(response.data)
        } catch {
          // Token tidak sah — buang
          localStorage.removeItem(TOKEN_KEY)
          setToken(null)
          setUser(null)
        }
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const response = await axiosInstance.post('/auth/login', { email, password })
    const { access_token, user: userData } = response.data
    localStorage.setItem(TOKEN_KEY, access_token)
    setToken(access_token)
    setUser(userData)
  }

  const logout = async () => {
    try {
      await axiosInstance.post('/auth/logout')
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook untuk guna AuthContext dalam komponen mana-mana.
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth mesti digunakan dalam AuthProvider')
  }
  return context
}
