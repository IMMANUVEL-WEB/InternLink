import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthUser {
  id: number
  email: string
  role: 'company' | 'student' | 'admin'
  profile?: {
    id: number
    name: string
    logo?: string
    photo?: string
  }
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, token: string) => void
  clearAuth: () => void
  updateProfile: (profile: Partial<AuthUser['profile']>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
      updateProfile: (profile) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, profile: { ...state.user.profile, ...profile } as AuthUser['profile'] }
            : null,
        })),
    }),
    { name: 'internlink-auth' }
  )
)
