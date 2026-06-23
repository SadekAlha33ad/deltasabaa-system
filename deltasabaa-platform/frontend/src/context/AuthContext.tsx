import React, { createContext, useContext, useCallback } from 'react'
import { useAuthStore } from '@store/authStore'

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string) => void
  logout: () => void
  hasPermission: (permission: string, scope?: string) => boolean
}

export interface AuthUser {
  id: string; email: string; name: string; role: string; permissions: string[]; exp: number
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading, setAuth, clearAuth } = useAuthStore()

  const login = useCallback((token: string) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const authUser: AuthUser = { id: payload.sub, email: payload.email, name: payload.name, role: payload.role, permissions: payload.permissions || [], exp: payload.exp }
      setAuth(authUser, token)
      localStorage.setItem('access_token', token)
    } catch { clearAuth() }
  }, [setAuth, clearAuth])

  const logout = useCallback(() => { clearAuth(); localStorage.removeItem('access_token') }, [clearAuth])

  const hasPermission = useCallback((permission: string, scope?: string): boolean => {
    if (!user) return false
    if (user.role === 'System Administrator') return true
    const fullPerm = scope ? `${permission}:${scope}` : permission
    return user.permissions.includes(fullPerm) || user.permissions.includes(permission)
  }, [user])

  return <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout, hasPermission }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
