import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { getAccessToken, getRefreshToken } from "./helpers/localStorage"

export default function PrivateRoutes() {
  const auth = useAuth()
  if (!auth.user || !getRefreshToken() || !getAccessToken())
    return <Navigate to="/login" />
  return <Outlet />
}
