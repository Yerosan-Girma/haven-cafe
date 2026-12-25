import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../utils/api'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  // Handle automatic logout on 401 expired session responses
  useEffect(() => {
    const handleExpired = () => logout()
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [logout])

  // On mount, try to fetch current user if token exists
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token')
      if (storedToken) {
        try {
          const { data } = await authAPI.getMe()
          if (data.success) {
            setUser(data.user)
            setToken(storedToken)
          } else {
            logout()
          }
        } catch {
          logout()
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [logout])

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials)
    if (data.success) {
      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const register = async (userData) => {
    const { data } = await authAPI.register(userData)
    if (data.success) {
      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
