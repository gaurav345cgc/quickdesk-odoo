"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import type { User } from "@/types"

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAuthenticated: false,
})

export const useAuthContext = () => useContext(AuthContext)

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (!loading) {
      setIsInitialized(true)
    }
  }, [loading])

  const value = {
    user,
    loading: loading || !isInitialized,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
} 