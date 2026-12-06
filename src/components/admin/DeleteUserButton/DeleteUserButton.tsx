import { deleteUser } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { User } from "@/types/types"
import { ActionIcon, Tooltip } from "@mantine/core"
import { mdiAccountRemoveOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ConfirmModal } from "@/components/common"

interface DeleteUserButtonProps {
  user: User
}

export default function DeleteUserButton({ user }: DeleteUserButtonProps) {
  const notifications = useNotifications()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const [opened, setOpened] = useState(false)

  const deleteUserMutation = useMutation({
    mutationFn: (id: bigint) => {
      return deleteUser(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_users"] })
      handleClose()
    },
    onError: () => {
      notifications.showMessage("admin.users.delete.error", Severity.ERROR)
    },
  })

  const handleDeleteUser = () => deleteUserMutation.mutate(user.id)
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <Tooltip
        label={t("admin.users.delete.title", {
          name: user.username,
        })}
      >
        <ActionIcon color="error.5" onClick={handleOpen}>
          <Icon path={mdiAccountRemoveOutline} size={1} />
        </ActionIcon>
      </Tooltip>
      <ConfirmModal
        opened={opened}
        title={t("admin.users.delete.title", {
          name: user.username,
        })}
        description={t("admin.users.delete.description", {
          name: user.username,
        })}
        onClose={handleClose}
        onConfirm={handleDeleteUser}
        destructive={true}
        confirmTimeout={5}
      />
    </>
  )
}
