import { createContext } from 'react'

export type UserRole = 'USER' | 'ADMIN'

export interface AuthUser {
  id: number
  email: string
  role: UserRole
  name: string
}

export interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
