import { createContext } from 'react'
import type { StaffSession } from '@/types'

export interface AuthContextValue {
  session: StaffSession | null
  loading: boolean
  isPreviewAuth: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  enterPreviewSession: () => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

