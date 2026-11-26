import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin-token'))
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = async (password) => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.post('/api/admin/login', { password })
      const newToken = res.data.access_token
      localStorage.setItem('admin-token', newToken)
      setToken(newToken)
      return true
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('admin-token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, login, logout, isLoading, error, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
