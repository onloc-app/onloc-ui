import { lockDevice } from "@/api"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import type { Device } from "@/types/types"
import { Button, Modal, TextInput, Tooltip } from "@mantine/core"
import { mdiLockOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation } from "@tanstack/react-query"
import { useState, type SubmitEventHandler } from "react"
import { useTranslation } from "react-i18next"
import classes from "./LockDeviceButton.module.css"

interface LockDeviceButtonProps {
  device: Device
}

export default function LockDeviceButton({ device }: LockDeviceButtonProps) {
  const notifications = useNotifications()
  const { t } = useTranslation()

  const [opened, setOpened] = useState(false)
  const [message, setMessage] = useState<string>("")

  const handleOpen = () => {
    setOpened(true)
  }
  const handleClose = () => {
    setOpened(false)
  }

  const lockDeviceMutation = useMutation({
    mutationFn: (message: string | null = null) =>
      lockDevice(device.id, message),
    onSuccess: (status) => {
      if (status === 200) {
        notifications.showMessage(
          "devices.lock.sent",
          Severity.SUCCESS,
        )
      } else {
        notifications.showMessage(
          "devices.lock.queued",
          Severity.INFO,
        )
      }
    },
    onError: (error) => notifications.showMessage(error.message, Severity.ERROR),
  })

  const handleLock: SubmitEventHandler = async (e?) => {
    e?.preventDefault()

    lockDeviceMutation.mutate(
      message && message.trim().length > 0 ? message : null,
    )
    setMessage("")
    handleClose()
  }

  return (
    <>
      <Tooltip
        label={t("devices.lock.tooltip", {
          name: device.name,
        })}
        openDelay={500}
        position="bottom"
      >
        <Button
          className={classes["button"]}
          variant="subtle"
          color="default"
          rightSection={<Icon path={mdiLockOutline} size={1} />}
          onClick={handleOpen}
        >
          {t("devices.lock.label")}
        </Button>
      </Tooltip>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={t("devices.lock.tooltip", {
          name: device.name,
        })}
        centered
      >
        <form className={classes["form"]} onSubmit={handleLock}>
          <div className={classes["form__content"]}>
            <TextInput
              label={t("devices.lock.message_label")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <div className={classes["form__actions"]}>
            <Button variant="subtle" onClick={handleClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit">
              {t("devices.lock.label")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
