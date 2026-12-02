import { deleteUser } from "@/api"
import { useAuth } from "@/hooks/useAuth"
import { Severity } from "@/types/enums"
import type { User } from "@/types/types"
import { ActionIcon, Tooltip } from "@mantine/core"
import { mdiAccountRemoveOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ConfirmModal } from "@/components"

interface DeleteUserButtonProps {
  user: User
}

// TODO i18n strings

export default function DeleteUserButton({ user }: DeleteUserButtonProps) {
  const auth = useAuth()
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
      auth.throwMessage("components.delete_user_button.error", Severity.ERROR)
    },
  })

  const handleDeleteUser = () => {
    deleteUserMutation.mutate(user.id)
  }

  const handleOpen = () => {
    setOpened(true)
  }
  const handleClose = () => {
    setOpened(false)
  }

  return (
    <>
      <Tooltip
        label={t("components.delete_user_button.title", {
          name: user.username,
        })}
      >
        <ActionIcon color="error.5" onClick={handleOpen}>
          <Icon path={mdiAccountRemoveOutline} size={1} />
        </ActionIcon>
      </Tooltip>
      <ConfirmModal
        opened={opened}
        title={t("components.delete_user_button.title", {
          name: user.username,
        })}
        description={t("components.delete_user_button.description", {
          name: user.username,
        })}
        onClose={handleClose}
        onConfirm={handleDeleteUser}
        confirmLabel={t("components.delete_user_button.delete")}
        confirmTimeout={5}
      />
    </>
  )
}
