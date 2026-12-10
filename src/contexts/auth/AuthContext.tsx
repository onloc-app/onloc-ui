import type { LoginResponse, RegisterResponse } from "@/api"
import type { LoginCredentials, RegisterCredentials, User } from "@/types/types"
import { createContext } from "react"

interface AuthContextType {
  user: User | null
  loginAction: (credentials: LoginCredentials) => Promise<LoginResponse>
  registerAction: (
    credentials: RegisterCredentials,
  ) => Promise<RegisterResponse>
  logoutAction: () => void
  changeUsernameAction: (username: string) => Promise<unknown>
  changePasswordAction: (password: string) => Promise<unknown>
}

const AuthContext = createContext<AuthContextType | null>(null)

export default AuthContext
