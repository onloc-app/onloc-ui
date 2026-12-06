import { ApiError, deleteDevice } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Device } from "@/types/types"
import { ActionIcon, Tooltip } from "@mantine/core"
import { mdiDeleteOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ConfirmModal } from "@/components/common"

interface DeleteDeviceButtonProps {
  device: Device
}

export default function DeleteDeviceButton({
  device,
}: DeleteDeviceButtonProps) {
  const notifications = useNotifications()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const deleteDeviceMutation = useMutation({
    mutationFn: () => {
      return deleteDevice(device.id)
    },
    onSuccess: () => {
      handleClose()
      notifications.showMessage(
        "devices.delete.deleted",
        Severity.SUCCESS,
      )
      queryClient.invalidateQueries({ queryKey: ["devices"] })
    },
    onError: (error: ApiError) => {
      notifications.showMessage(error.message, Severity.ERROR)
    },
  })

  const [opened, setOpened] = useState(false)

  const handleDeleteDevice = () => deleteDeviceMutation.mutate()
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <Tooltip
        label={t("devices.delete.title", {
          name: device.name,
        })}
        openDelay={500}
        position="bottom"
      >
        <ActionIcon onClick={handleOpen} color="error.5">
          <Icon path={mdiDeleteOutline} size={1} />
        </ActionIcon>
      </Tooltip>
      <ConfirmModal
        opened={opened}
        title={t("devices.delete.title", {
          name: device.name,
        })}
        description={t("devices.delete.description")}
        onClose={handleClose}
        onConfirm={handleDeleteDevice}
        destructive={true}
      />
    </>
  )
}
