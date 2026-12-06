import { flashDevice } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Device } from "@/types/types"
import { Button, Tooltip } from "@mantine/core"
import { mdiLightbulbOnOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import classes from "./FlashDeviceButton.module.css"

interface FlashDeviceButtonProps {
  device: Device
}

export default function FlashDeviceButton({ device }: FlashDeviceButtonProps) {
  const notifications = useNotifications()
  const { t } = useTranslation()

  const flashDeviceMutation = useMutation({
    mutationFn: () => flashDevice(device.id),
    onSuccess: (status) => {
      if (status === 200) {
        notifications.showMessage(
          "devices.flash.sent",
          Severity.SUCCESS,
        )
      } else {
        notifications.showMessage(
          "devices.flash.queued",
          Severity.INFO,
        )
      }
    },
    onError: (error) => notifications.showMessage(error.message, Severity.ERROR),
  })

  return (
    <>
      <Tooltip
        label={t("devices.flash.tooltip", {
          name: device.name,
        })}
        openDelay={500}
        position="bottom"
      >
        <Button
          className={classes["button"]}
          variant="subtle"
          color="default"
          rightSection={<Icon path={mdiLightbulbOnOutline} size={1} />}
          onClick={() => flashDeviceMutation.mutate()}
        >
          {t("devices.flash.label")}
        </Button>
      </Tooltip>
    </>
  )
}
