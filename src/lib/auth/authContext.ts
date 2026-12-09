import { createContext } from 'react'
import type { MeResponse } from '@/types/auth'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error'

export interface AuthContextValue {
  user: MeResponse | null
  status: AuthStatus
  error: string | null
  refreshUser: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
