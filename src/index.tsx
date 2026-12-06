import AdminRoutes from "@/AdminRoutes"
import { AuthProvider } from "@/contexts/auth"
import CustomThemeProvider from "@/contexts/theme/ThemeContext"
import "@/i18n"
import "@/index.css"
import {
  Admin,
  Connections,
  Dashboard,
  Devices,
  Login,
  Map,
  Profile,
  Register,
  Settings,
  NotFound,
} from "@/pages"
import PrivateRoutes from "@/PrivateRoutes"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { setWorkerUrl } from "maplibre-gl"
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url"
import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { SettingsProvider } from "./contexts/settings"
import { SocketProvider } from "./contexts/socket"
import { MainAppShell } from "@/components/layout"
import UnauthenticatedRoutes from "./UnauthenticatedRoutes"
import { NotificationsProvider } from "./contexts/notifications"

const container = document.getElementById("root")

if (!container) {
  throw new Error("Root element not found")
}

setWorkerUrl(maplibreWorkerUrl)

const root = ReactDOM.createRoot(container)

const queryClient = new QueryClient()

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CustomThemeProvider>
          <NotificationsProvider>
            <AuthProvider>
              <SocketProvider>
                <SettingsProvider>
                  <Routes>
                    <Route path="/health" element={<p>OK</p>} />
                    <Route element={<PrivateRoutes />}>
                      <Route element={<MainAppShell />}>
                        <Route
                          path="/"
                          element={<Navigate to={"/dashboard"} />}
                        />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/map" element={<Map />} />
                        <Route path="/devices" element={<Devices />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/connections" element={<Connections />} />
                        <Route element={<AdminRoutes />}>
                          <Route path="/admin" element={<Admin />} />
                        </Route>
                      </Route>
                    </Route>
                    <Route element={<UnauthenticatedRoutes />}>
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </SettingsProvider>
              </SocketProvider>
            </AuthProvider>
          </NotificationsProvider>
        </CustomThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
