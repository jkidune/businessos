import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { AppUser, UserRole } from '@/types'

interface AuthState {
  user: AppUser | null
  isLoading: boolean
  isAuthenticated: boolean
  setUser: (user: AppUser | null) => void
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    if (!data.user) return { error: 'Sign in failed.' }
    const role = (data.user.user_metadata?.role ?? 'cashier') as UserRole
    set({
      user: {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name ?? email,
        role,
        business_id: data.user.user_metadata?.business_id ?? '',
      },
      isAuthenticated: true,
      isLoading: false,
    })
    return { error: null }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, isAuthenticated: false })
  },

  refreshSession: async () => {
    set({ isLoading: true })
    const { data } = await supabase.auth.getSession()
    if (data.session?.user) {
      const u = data.session.user
      set({
        user: {
          id: u.id,
          email: u.email!,
          name: u.user_metadata?.name ?? u.email!,
          role: (u.user_metadata?.role ?? 'cashier') as UserRole,
          business_id: u.user_metadata?.business_id ?? '',
        },
        isAuthenticated: true,
        isLoading: false,
      })
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  isAdmin: () => get().user?.role === 'admin',
}))
