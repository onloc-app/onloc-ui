import type { Severity } from "@/types/enums"
import { createContext } from "react"

interface NotificationsContextType {
  showMessage: (stringKey: string, severity: Severity) => void
}

const NotificationsContext = createContext<NotificationsContextType | null>(
  null,
)

export default NotificationsContext
