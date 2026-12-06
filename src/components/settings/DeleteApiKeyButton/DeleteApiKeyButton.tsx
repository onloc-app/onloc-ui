import { ApiError, deleteApiKey } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { ApiKey } from "@/types/types"
import { ActionIcon, Tooltip } from "@mantine/core"
import { mdiDeleteOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ConfirmModal } from "@/components/common"

interface DeleteApiKeyButtonProps {
  apiKey: ApiKey
}

export default function DeleteApiKeyButton({
  apiKey,
}: DeleteApiKeyButtonProps) {
  const notifications = useNotifications()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const [opened, setOpened] = useState<boolean>(false)

  const deleteApiKeyMutation = useMutation({
    mutationFn: () => deleteApiKey(apiKey.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api_keys"] })
      handleClose()
    },
    onError: (error: ApiError) => {
      notifications.showMessage(error.message, Severity.ERROR)
    },
  })

  const handleDeleteApiKey = () => deleteApiKeyMutation.mutate()
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <Tooltip
        label={`${t("common.actions.delete")} ${apiKey.name}`}
        openDelay={500}
        position="top"
      >
        <ActionIcon onClick={handleOpen} color="error.5">
          <Icon path={mdiDeleteOutline} size={1} />
        </ActionIcon>
      </Tooltip>
      <ConfirmModal
        opened={opened}
        title={t("settings.api_keys.delete.title", {
          name: apiKey.name,
        })}
        onClose={handleClose}
        onConfirm={handleDeleteApiKey}
        destructive={true}
      />
    </>
  )
}
