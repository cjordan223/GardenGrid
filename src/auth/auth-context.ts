import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export type AuthSession = Session | null
export type AppUser = User | null

export type AuthContextValue = {
  session: AuthSession
  user: AppUser
  loading: boolean
  signInWithOtp: (email: string, nextPath?: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
