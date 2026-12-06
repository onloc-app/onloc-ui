import { mdiPlus } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useState, type FormEvent } from "react"
import MaxDevicesField from "../MaxDevicesField/MaxDevicesField"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Tier } from "@/types/types"
import { postTier } from "@/api/src/tierApi"
import { Severity } from "@/types/enums"
import type { ApiError } from "@/api"
import { useTranslation } from "react-i18next"
import { ActionIcon, Button, Modal, TextInput, Tooltip } from "@mantine/core"
import classes from "./CreateTierButton.module.css"
import { useNotifications } from "@/hooks/useNotifications"

export default function CreateTierButton() {
  const notifications = useNotifications()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const postTierMutation = useMutation({
    mutationFn: (tier: Tier) => {
      return postTier(tier)
    },
    onSuccess: () => {
      notifications.showMessage("Tier created", Severity.SUCCESS)
      handleClose()
      resetForm()
      queryClient.invalidateQueries({ queryKey: ["tiers"] })
    },
    onError: (error: ApiError) => {
      notifications.showMessage(error.message, Severity.ERROR)
    },
  })

  const [opened, setOpened] = useState<boolean>(false)
  const [name, setName] = useState<string>("")
  const [nameError, setNameError] = useState<string>("")
  const [maxDevices, setMaxDevices] = useState<number | null>(null)

  const resetForm = () => {
    setName("")
    setNameError("")
    setMaxDevices(null)
  }

  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  const handleCreateTier = (event: FormEvent) => {
    event.preventDefault()

    setNameError("")

    if (name.trim() !== "") {
      postTierMutation.mutate({
        id: -1n,
        name: name,
        max_devices: maxDevices,
        order_rank: -1,
      })
    } else {
      setNameError("Name is required")
    }
  }

  return (
    <>
      <Tooltip label={t("admin.tiers.create.tooltip")} position="right">
        <ActionIcon onClick={handleOpen}>
          <Icon path={mdiPlus} size={1} />
        </ActionIcon>
      </Tooltip>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={t("admin.tiers.create.title")}
        centered
      >
        <form className={classes["form"]} onSubmit={handleCreateTier}>
          <div className={classes["form__content"]}>
            <TextInput
              label={t("common.fields.name")}
              error={nameError}
              withAsterisk
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <MaxDevicesField
              withAsterisk
              value={maxDevices}
              onChange={setMaxDevices}
            />
          </div>
          <div className={classes["form__actions"]}>
            <Button variant="subtle" onClick={handleClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit" disabled={name.trim() === ""}>
              {t("common.actions.create")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
