import { Button, Modal, Text } from "@mantine/core"
import { useEffect, useState } from "react"

import classes from "./ConfirmModal.module.css"
import { useTranslation } from "react-i18next"

interface ConfirmModalProps {
  opened: boolean
  title: string
  onClose: () => void
  onConfirm: () => void
  description?: string | null
  confirmLabel?: string | null
  cancelLabel?: string | null
  destructive?: boolean
  confirmTimeout?: number
}

export default function ConfirmModal({
  opened,
  title,
  onClose,
  onConfirm,
  description = null,
  confirmLabel = null,
  cancelLabel = null,
  destructive = false,
  confirmTimeout = 0,
}: ConfirmModalProps) {
  const { t } = useTranslation()

  const [secondsLeft, setSecondsLeft] = useState(confirmTimeout)

  useEffect(() => {
    if (!opened) {
      setSecondsLeft(confirmTimeout)
      return
    }

    if (confirmTimeout <= 0) {
      setSecondsLeft(0)
      return
    }

    const start = Date.now()
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000)
      const remaining = Math.max(confirmTimeout - elapsed, 0)

      setSecondsLeft(remaining)

      if (remaining <= 0) {
        clearInterval(interval)
      }
    }, 200)

    return () => clearInterval(interval)
  }, [opened, confirmTimeout])

  const enableConfirm = secondsLeft <= 0
  const finalConfirmLabel = destructive
    ? t("common.actions.delete")
    : t("common.actions.confirm")

  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <div className={classes["container"]}>
        {description && <Text>{description}</Text>}
        <div className={classes["container__actions"]}>
          <Button variant="subtle" onClick={onClose}>
            {cancelLabel ?? t("common.actions.cancel")}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!enableConfirm}
            color={destructive ? "error.5" : undefined}
          >
            {enableConfirm ? (confirmLabel ?? finalConfirmLabel) : secondsLeft}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
