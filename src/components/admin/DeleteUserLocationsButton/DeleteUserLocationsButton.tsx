import { deleteLocationsByUserId } from "@/api"
import type { User } from "@/types/types"
import { ActionIcon, Tooltip } from "@mantine/core"
import { mdiMapMarkerRemoveOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ConfirmModal } from "@/components/common"

interface DeleteUserLocationsButtonProps {
  user: User
  disabled?: boolean
}

export default function DeleteUserLocationsButton({
  user,
  disabled = false,
}: DeleteUserLocationsButtonProps) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const [opened, setOpened] = useState<boolean>(false)

  const deleteLocationsMutation = useMutation({
    mutationFn: (id: bigint) => {
      return deleteLocationsByUserId(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin_users"] })
      handleClose()
    },
  })

  const handleDeleteLocations = () => deleteLocationsMutation.mutate(user.id)
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <Tooltip label={t("admin.users.delete_locations.tooltip")}>
        <ActionIcon onClick={handleOpen} disabled={disabled}>
          <Icon path={mdiMapMarkerRemoveOutline} size={1} />
        </ActionIcon>
      </Tooltip>
      <ConfirmModal
        opened={opened}
        title={t("admin.users.delete_locations.title")}
        description={t("admin.users.delete_locations.description", {
          name: user.username,
        })}
        onClose={handleClose}
        onConfirm={handleDeleteLocations}
        destructive={true}
      />
    </>
  )
}
