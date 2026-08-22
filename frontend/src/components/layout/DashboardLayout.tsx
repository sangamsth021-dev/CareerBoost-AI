"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "./Sidebar"
import { useAuthStore } from "@/stores/authStore"
import { authApi } from "@/lib/api"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, token, isAuthenticated, setUser } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("token")
      if (!storedToken) {
        router.push("/auth/login")
        return
      }

      if (!isAuthenticated) {
        try {
          const userData = await authApi.getMe(storedToken) as any
          setUser(userData)
        } catch {
          localStorage.removeItem("token")
          router.push("/auth/login")
          return
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [isAuthenticated, router, setUser])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-muted/50">
        <div className="container mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
