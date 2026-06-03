import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '@/services/api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,

      login: async (email, password) => {
        const { data } = await api.post('/v1/auth/login', { email, password })
        localStorage.setItem('token', data.token)
        set({ user: data.user, token: data.token })
        return data.user
      },

      logout: async () => {
        try { await api.post('/v1/auth/logout') } catch {}
        localStorage.removeItem('token')
        set({ user: null, token: null })
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/v1/auth/me')
          set({ user: data })
        } catch {
          localStorage.removeItem('token')
          set({ user: null, token: null })
        }
      },

      // Helpers de permisos
      can: (permission) => {
        const perms = get().user?.permissions ?? {}
        return !!perms[permission]
      },

      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'mirmi-auth',
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
)
