import { rejectConnectionRequest } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Connection } from "@/types/types"
import { ActionIcon } from "@mantine/core"
import { mdiAccountRemoveOutline, mdiCancel, mdiClose } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

interface RejectConnectionButtonProps {
  connection: Connection
  mode?: "reject" | "remove" | "cancel"
}

export default function RejectConnectionButton({
  connection,
  mode = "reject",
}: RejectConnectionButtonProps) {
  const notifications = useNotifications()
  const queryClient = useQueryClient()

  const rejectConnectionRequestMutation = useMutation({
    mutationFn: () => rejectConnectionRequest(connection.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] })
      let message = "connections.reject.rejected"
      if (mode === "remove")
        message = "connections.reject.removed"
      if (mode === "cancel")
        message = "connections.reject.canceled"
      notifications.showMessage(message, Severity.SUCCESS)
    },
    onError: () => {
      let message = "connections.reject.errors.rejected"
      if (mode === "remove")
        message = "connections.reject.errors.removed"
      if (mode === "cancel")
        message = "connections.reject.errors.canceled"
      notifications.showMessage(message, Severity.ERROR)
    },
  })

  let icon = mdiClose
  if (mode === "remove") icon = mdiAccountRemoveOutline
  if (mode === "cancel") icon = mdiCancel

  return (
    <ActionIcon
      color="error.5"
      radius="md"
      onClick={() => rejectConnectionRequestMutation.mutate()}
    >
      <Icon path={icon} size={1} />
    </ActionIcon>
  )
}
