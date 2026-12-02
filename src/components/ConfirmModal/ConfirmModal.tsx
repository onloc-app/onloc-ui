import { Button, Modal, Text } from "@mantine/core"
import { useEffect, useState } from "react"

import classes from "./ConfirmModal.module.css"
import { useTranslation } from "react-i18next"

interface ConfirmModalProps {
  opened: boolean
  title: string
  description: string
  onClose: () => void
  onConfirm: () => void
  confirmLabel?: string | null
  cancelLabel?: string | null
  confirmTimeout?: number
}

export default function ConfirmModal({
  opened,
  title,
  description,
  onClose,
  onConfirm,
  confirmLabel = null,
  cancelLabel = null,
  confirmTimeout = 0,
}: ConfirmModalProps) {
  const { t } = useTranslation()

  const [openedAt, setOpenedAt] = useState<Date>(new Date())
  const [secondsLeft, setSecondsLeft] = useState(confirmTimeout)

  useEffect(() => {
    if (opened) {
      setOpenedAt(new Date())
      setSecondsLeft(confirmTimeout)
    }

    const interval = setInterval(() => {
      const elapsed = Math.floor(
        new Date().getTime() - openedAt.getTime() / 1000,
      )
      const remaining = Math.max(confirmTimeout - elapsed, 0)

      setSecondsLeft(remaining)

      if (remaining <= 0) {
        clearInterval(interval)
      }
    }, 200)

    return () => clearInterval(interval)
  }, [opened])

  const enableConfirm = secondsLeft <= 0

  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <div className={classes["container"]}>
        <Text>{description}</Text>
        <div className={classes["container__actions"]}>
          <Button variant="subtle" onClick={onClose}>
            {cancelLabel ?? t("components.confirm_modal.cancel")}
          </Button>
          <Button onClick={onConfirm} disabled={!enableConfirm} color="error.5">
            {enableConfirm
              ? (confirmLabel ?? t("components.confirm_modal.confirm"))
              : secondsLeft}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
