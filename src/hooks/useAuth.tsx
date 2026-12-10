import { AuthContext } from "@/contexts/auth"
import type { User } from "@/types/types"
import { useContext } from "react"

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}

export const useAuthenticatedUser = (): User => {
  const { user } = useAuth()
  if (!user) {
    throw new Error(
      "useAuthenticatedUser must be used within an authenticated route",
    )
  }
  return user
}
