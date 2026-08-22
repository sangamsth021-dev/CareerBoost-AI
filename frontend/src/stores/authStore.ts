"use client"

import { create } from "zustand"

interface User {
  id: number
  email: string
  name: string
  target_roles?: string
  experience_level?: string
  created_at: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (token, user) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token)
    }
    set({ user, token, isAuthenticated: true })
  },
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token")
    }
    set({ user: null, token: null, isAuthenticated: false })
  },
  setUser: (user) => set({ user }),
}))

// Initialize from localStorage
export function initAuth() {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token")
    if (token) {
      // Token exists, user will be loaded on mount
      return token
    }
  }
  return null
}
