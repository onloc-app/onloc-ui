import type { ReactElement } from "react"
import NotificationsContext from "./NotificationsContext"
import type { Severity } from "@/types/enums"
import { notifications } from "@mantine/notifications"
import { useTranslation } from "react-i18next"

interface NotificationsProviderProps {
  children: ReactElement
}

export default function NotificationsProvider({
  children,
}: NotificationsProviderProps) {
  const { t } = useTranslation()

  function showMessage(stringKey: string, severity: Severity) {
    notifications.show({
      message: t(stringKey),
      position: "top-center",
      color: severity,
    })
  }

  return (
    <NotificationsContext.Provider value={{ showMessage }}>
      {children}
    </NotificationsContext.Provider>
  )
}
