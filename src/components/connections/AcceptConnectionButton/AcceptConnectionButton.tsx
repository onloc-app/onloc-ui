import { acceptConnectionRequest } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Connection } from "@/types/types"
import { ActionIcon } from "@mantine/core"
import { mdiCheck } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

interface AcceptConnectionButtonProps {
  connection: Connection
}

export default function AcceptConnectionButton({
  connection,
}: AcceptConnectionButtonProps) {
  const notifications = useNotifications()
  const queryClient = useQueryClient()

  const acceptConnectionRequestMutation = useMutation({
    mutationFn: () => acceptConnectionRequest(connection.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connections"] })
      notifications.showMessage(
        "connections.accept.accepted",
        Severity.SUCCESS,
      )
    },
    onError: () => {
      notifications.showMessage(
        "connections.accept.error",
        Severity.ERROR,
      )
    },
  })

  return (
    <ActionIcon
      color="success.3"
      radius="md"
      onClick={() => acceptConnectionRequestMutation.mutate()}
    >
      <Icon path={mdiCheck} size={1} />
    </ActionIcon>
  )
}
