import type { ApiError } from "@/api"
import { deleteTier } from "@/api/src/tierApi"
import { ConfirmModal } from "@/components/common"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Tier } from "@/types/types"
import { ActionIcon } from "@mantine/core"
import { mdiTrashCanOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"

interface DeleteTierButtonProps {
  tier: Tier
}

export default function DeleteTierButton({ tier }: DeleteTierButtonProps) {
  const queryClient = useQueryClient()
  const notifications = useNotifications()
  const { t } = useTranslation()

  const deleteTierMutation = useMutation({
    mutationFn: () => deleteTier(tier.id),
    onSuccess: () => {
      handleClose()
      queryClient.invalidateQueries({ queryKey: ["tiers"] })
      queryClient.invalidateQueries({ queryKey: ["admin_users"] })
      queryClient.invalidateQueries({ queryKey: ["server_settings"] })
    },
    onError: (error: ApiError) =>
      notifications.showMessage(error.message, Severity.ERROR),
  })

  const [opened, setOpened] = useState<boolean>(false)

  const handleDeleteTier = () => deleteTierMutation.mutate()
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <ActionIcon color="error.5" onClick={handleOpen}>
        <Icon path={mdiTrashCanOutline} size={1} />
      </ActionIcon>
      <ConfirmModal
        opened={opened}
        title={t("admin.tiers.delete.title", { name: tier.name })}
        description={t("admin.tiers.delete.description", {
          name: tier.name,
        })}
        onClose={handleClose}
        onConfirm={handleDeleteTier}
        destructive={true}
      />
    </>
  )
}
