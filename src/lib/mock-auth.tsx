'use client'

// === ReviewLens — Autenticación Mock (simula Supabase Auth) ===

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { UserProfile } from '@/types'

// ─── Claves de localStorage ───
const SESSION_KEY = 'reviewlens_session'
const USERS_KEY = 'reviewlens_users'

// ─── Usuarios pre-sembrados ───
const SEED_USERS: (UserProfile & { password: string })[] = [
  {
    id: 'user-demo-1',
    email: 'demo@reviewlens.com',
    name: 'Demo User',
    plan: 'starter',
    analyses_count: 12,
    analyses_limit: 50,
    created_at: '2026-01-15T10:30:00Z',
    password: 'demo1234',
  },
  {
    id: 'user-pro-1',
    email: 'pro@reviewlens.com',
    name: 'Usuario Pro',
    plan: 'pro',
    analyses_count: 47,
    analyses_limit: 999999,
    created_at: '2025-11-03T08:15:00Z',
    password: 'pro1234',
  },
]

// ─── Tipo del contexto ───
interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateUser: (updates: Partial<UserProfile>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ─── Helpers de localStorage ───
function getStoredUsers(): (UserProfile & { password: string })[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function setStoredUsers(users: (UserProfile & { password: string })[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function getStoredSession(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(SESSION_KEY)
}

function setStoredSession(userId: string) {
  if (typeof window === 'undefined') return
  localStorage.setItem(SESSION_KEY, userId)
}

function clearStoredSession() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(SESSION_KEY)
}

function seedUsersIfNeeded() {
  const existing = getStoredUsers()
  if (existing.length > 0) return

  setStoredUsers(SEED_USERS)
}

// ─── Provider ───
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Inicializar: loguear automáticamente como usuario Pro (sin login/paywall)
  useEffect(() => {
    seedUsersIfNeeded()
    
    const users = getStoredUsers()
    const proUser = users.find((u) => u.id === 'user-pro-1')
    
    if (proUser) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...profile } = proUser
      setUser(profile)
    }

    setLoading(false)
  }, [])

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      const normalizedEmail = email.trim().toLowerCase()
      const users = getStoredUsers()
      const found = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      )

      if (!found) {
        return { success: false, error: 'Credenciales inválidas. Verifica tu email y contraseña.' }
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...profile } = found
      setUser(profile)
      setStoredSession(found.id)

      return { success: true }
    },
    []
  )

  const register = useCallback(
    async (
      email: string,
      password: string,
      name: string
    ): Promise<{ success: boolean; error?: string }> => {
      const normalizedEmail = email.trim().toLowerCase()

      if (!normalizedEmail || !password || !name.trim()) {
        return { success: false, error: 'Todos los campos son obligatorios.' }
      }

      if (password.length < 6) {
        return { success: false, error: 'La contraseña debe tener al menos 6 caracteres.' }
      }

      const users = getStoredUsers()
      const exists = users.find((u) => u.email.toLowerCase() === normalizedEmail)

      if (exists) {
        return { success: false, error: 'Ya existe una cuenta con este email.' }
      }

      const newUser = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        email: normalizedEmail,
        name: name.trim(),
        plan: 'free' as const,
        analyses_count: 0,
        analyses_limit: 3,
        created_at: new Date().toISOString(),
        password,
      }

      users.push(newUser)
      setStoredUsers(users)

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...profile } = newUser
      setUser(profile)
      setStoredSession(newUser.id)

      return { success: true }
    },
    []
  )

  const logout = useCallback(() => {
    setUser(null)
    clearStoredSession()
  }, [])

  const updateUser = useCallback(
    (updates: Partial<UserProfile>) => {
      if (!user) return

      const updatedProfile = { ...user, ...updates }
      setUser(updatedProfile)

      // También actualizar en la lista de usuarios almacenados
      const users = getStoredUsers()
      const idx = users.findIndex((u) => u.id === user.id)
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...updates }
        setStoredUsers(users)
      }
    },
    [user]
  )

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ───
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un <AuthProvider>')
  }
  return context
}
