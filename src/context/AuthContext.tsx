import { useState, type ReactNode } from 'react'
import { loginRequest, registerRequest } from '../services/auth'
import { AuthContext, type AuthUser } from './auth-context'

const TOKEN_KEY = 'notes_access_token'
const NAME_KEY = 'notes_user_name'

function getUserFromToken(token: string, preferredName?: string): AuthUser | null {
  try {
    const payloadPart = token.split('.')[1]
    if (!payloadPart) return null

    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(normalized)) as {
      sub?: number
      email?: string
      role?: string
      exp?: number
    }

    if (
      typeof payload.sub !== 'number' ||
      typeof payload.email !== 'string' ||
      (payload.role !== 'USER' && payload.role !== 'ADMIN') ||
      (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now())
    ) {
      return null
    }

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: preferredName || payload.email.split('@')[0],
    }
  } catch {
    return null
  }
}

function getInitialUser() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null

  const user = getUserFromToken(token, localStorage.getItem(NAME_KEY) || undefined)
  if (!user) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(NAME_KEY)
  }
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getInitialUser)

  function saveSession(token: string, name?: string) {
    const nextUser = getUserFromToken(token, name)
    if (!nextUser) {
      throw new Error('The server returned an invalid or expired access token.')
    }

    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(NAME_KEY, nextUser.name)
    setUser(nextUser)
  }

  async function login(email: string, password: string) {
    const token = await loginRequest(email, password)
    saveSession(token)
  }

  async function register(name: string, email: string, password: string) {
    const token = await registerRequest(name, email, password)
    saveSession(token, name)
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(NAME_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

