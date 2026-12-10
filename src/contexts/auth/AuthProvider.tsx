import {
  ApiError,
  getUserInfo,
  login,
  logout,
  patchUser,
  register,
  type LoginResponse,
  type RegisterResponse,
} from "@/api"
import { clearTokens } from "@/api/apiClient"
import BlackLogo from "@/assets/images/foreground-black.svg"
import WhiteLogo from "@/assets/images/foreground.svg"
import { useColorMode } from "@/contexts/theme/ThemeContext"
import {
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "@/helpers/localStorage"
import { useNotifications } from "@/hooks/useNotifications"
import { useVersionCheck } from "@/hooks/useVersionCheck"
import { Severity } from "@/types/enums"
import type { LoginCredentials, RegisterCredentials, User } from "@/types/types"
import { Loader, Title } from "@mantine/core"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { type ReactElement } from "react"
import { useNavigate } from "react-router-dom"
import AuthContext from "./AuthContext"
import classes from "./AuthProvider.module.css"

interface AuthProviderProps {
  children: ReactElement
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate()
  const notifications = useNotifications()
  const { resolvedMode } = useColorMode()
  const queryClient = useQueryClient()

  const { data: user = null, isLoading } = useQuery<User | null>({
    queryKey: ["current_user_info"],
    queryFn: getUserInfo,
    enabled: !!getRefreshToken(),
  })

  useVersionCheck(!!user?.admin)

  async function completeAuth(tokens: {
    access_token: string
    refresh_token: string
  }) {
    setAccessToken(tokens.access_token)
    setRefreshToken(tokens.refresh_token)
    await queryClient.query({
      queryKey: ["current_user_info"],
      queryFn: getUserInfo,
    })
    navigate("/")
  }

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      login(credentials.username, credentials.password),
    onSuccess: completeAuth,
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        notifications.showMessage("auth.invalid_credentials", Severity.ERROR)
        return
      }
      notifications.showMessage("common.errors.generic", Severity.ERROR)
    },
  })

  const registerMutation = useMutation({
    mutationFn: (credentials: RegisterCredentials) =>
      register(credentials.username, credentials.password),
    onSuccess: completeAuth,
    onError: (error) => {
      if (error instanceof ApiError && error.status === 400) {
        notifications.showMessage("auth.username_taken", Severity.ERROR)
        return
      }
      notifications.showMessage("common.errors.generic", Severity.ERROR)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => logout(),
  })

  const patchUserMutation = useMutation({
    mutationFn: (updatedUser: Partial<User>) => patchUser(updatedUser),
    onSuccess: () => {
      notifications.showMessage("profile.updated", Severity.SUCCESS)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 400) {
        notifications.showMessage("auth.username_taken", Severity.ERROR)
        return
      }
      notifications.showMessage("common.errors.generic", Severity.ERROR)
    },
  })

  async function loginAction(
    credentials: LoginCredentials,
  ): Promise<LoginResponse> {
    try {
      return await loginMutation.mutateAsync(credentials)
    } catch (error) {
      console.error(error)
      throw error
    }
  }

  async function registerAction(
    credentials: RegisterCredentials,
  ): Promise<RegisterResponse> {
    try {
      return await registerMutation.mutateAsync(credentials)
    } catch (error) {
      console.error(error)
      throw error
    }
  }

  async function logoutAction() {
    try {
      await logoutMutation.mutateAsync()
    } catch (error) {
      console.error(error)
    } finally {
      clearTokens()
      queryClient.clear()
      navigate("/login")
    }
  }

  async function changeUsernameAction(username: string) {
    if (!user) return
    try {
      await patchUserMutation.mutateAsync({ id: user.id, username })
      queryClient.invalidateQueries({ queryKey: ["current_user_info"] })
    } catch (error) {
      console.error(error)
    }
  }

  async function changePasswordAction(password: string) {
    if (!user) return
    try {
      await patchUserMutation.mutateAsync({
        id: user.id,
        password: password,
      })
    } catch (error) {
      console.error(error)
    }
  }

  if (isLoading) {
    return (
      <div className={classes["container"]}>
        <div className={classes["app-name"]}>
          <img
            src={resolvedMode === "dark" ? WhiteLogo : BlackLogo}
            width={60}
            alt="Onloc logo"
          />
          <Title>Onloc</Title>
        </div>
        <Loader />
      </div>
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loginAction,
        registerAction,
        logoutAction,
        changeUsernameAction,
        changePasswordAction,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
