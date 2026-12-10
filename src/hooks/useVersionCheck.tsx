import { getStatus } from "@/api"
import {
  getOutdatedNotificationDismissedDate,
  setOutdatedNotificationDismissedDate,
} from "@/helpers/localStorage"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { useEffect } from "react"
import { version } from "../../package.json"

const ONE_DAY = 24 * 60 * 60 * 1000

export function useVersionCheck(isAdmin: boolean) {
  const notifications = useNotifications()

  const { data: status } = useQuery({
    queryKey: ["status"],
    queryFn: getStatus,
    enabled: isAdmin,
  })

  const { data: latestApiRelease } = useQuery({
    queryKey: ["github_api_release"],
    queryFn: async () => {
      const res = await axios.get(
        "https://api.github.com/repos/onloc-app/onloc-api/releases/latest",
      )
      return res.data
    },
    enabled: isAdmin,
  })

  const { data: latestUiRelease } = useQuery({
    queryKey: ["github_ui_release"],
    queryFn: async () => {
      const res = await axios.get(
        "https://api.github.com/repos/onloc-app/onloc-ui/releases/latest",
      )
      return res.data
    },
    enabled: isAdmin,
  })

  useEffect(() => {
    if (!isAdmin || !status || !latestApiRelease || !latestUiRelease) return

    const dismissedDate = getOutdatedNotificationDismissedDate()
    if (dismissedDate && Date.now() - dismissedDate.getTime() < ONE_DAY) return

    if (
      status.version !== latestApiRelease.tag_name ||
      version !== latestUiRelease.tag_name
    ) {
      notifications.showMessage(
        "common.warnings.server_outdated",
        Severity.WARNING,
      )
      setOutdatedNotificationDismissedDate(new Date())
    }
  }, [isAdmin, status, latestApiRelease, latestUiRelease, notifications])
}
