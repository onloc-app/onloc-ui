import { postApiKey } from "@/api"
import {
  ActionIcon,
  Button,
  Code,
  Modal,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core"
import { mdiContentCopy, mdiPlus } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState, type SubmitEventHandler } from "react"
import { useTranslation } from "react-i18next"
import classes from "./CreateApiKeyButton.module.css"
import { DatePickerInput } from "@mantine/dates"
import type { ApiKey } from "@/types/types"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"

export default function CreateApiKeyButton() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const notifications = useNotifications()

  const [opened, setOpened] = useState(false)
  const [apiKeyName, setApiKeyName] = useState("")
  const [apiKeyNameError, setApiKeyNameError] = useState("")
  const [expireAt, setExpireAt] = useState<string | null>(null)

  const [apiKey, setApiKey] = useState<ApiKey | null>(null)
  const [secret, setSecret] = useState<string | null>(null)
  const successOpened = useMemo(() => {
    return apiKey !== null && secret !== null
  }, [apiKey, secret])

  const postApiKeyMutation = useMutation({
    mutationFn: () => postApiKey(apiKeyName, expireAt),
    onSuccess: ({ api_key: apiKey, secret }) => {
      queryClient.invalidateQueries({ queryKey: ["api_keys"] })
      handleClose()
      setApiKeyName("")
      setExpireAt(null)
      handleSuccessOpen(apiKey, secret)
    },
  })

  const handleCreateApiKey: SubmitEventHandler = async (e?) => {
    e?.preventDefault()

    setApiKeyNameError("")
    if (apiKeyName.trim().length > 0) {
      postApiKeyMutation.mutate()
    } else {
      setApiKeyNameError("common.validation.name_required")
    }
  }

  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  const handleSuccessOpen = (apiKey: ApiKey, secret: string) => {
    setApiKey(apiKey)
    setSecret(secret)
  }
  const handleSuccessClose = () => {
    setApiKey(null)
    setSecret(null)
  }

  return (
    <>
      <Tooltip
        label={t("settings.api_keys.create.title")}
        openDelay={500}
        position="right"
      >
        <ActionIcon onClick={() => handleOpen()}>
          <Icon path={mdiPlus} size={1} />
        </ActionIcon>
      </Tooltip>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={t("settings.api_keys.create.title")}
        centered
      >
        <form className={classes["form"]} onSubmit={handleCreateApiKey}>
          <div className={classes["form__content"]}>
            <TextInput
              label={t("common.fields.name")}
              withAsterisk
              error={t(apiKeyNameError)}
              value={apiKeyName}
              onChange={(e) => setApiKeyName(e.target.value)}
            />
            <DatePickerInput
              label={t("settings.api_keys.create.expires_on")}
              clearable
              minDate={new Date()}
              value={expireAt}
              onChange={setExpireAt}
            />
          </div>
          <div className={classes["form__actions"]}>
            <Button variant="subtle" onClick={handleClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit">{t("common.actions.create")}</Button>
          </div>
        </form>
      </Modal>
      <Modal
        opened={successOpened}
        onClose={handleSuccessClose}
        title={t("settings.api_keys.create.success.title", {
          name: apiKey?.name,
        })}
        centered
      >
        <div className={classes["success"]}>
          <Text>{t("settings.api_keys.create.success.description")}</Text>
          <div className={classes["success__secret"]}>
            <Code className={classes["success__secret__key"]}>{secret}</Code>
            <Tooltip
              label={t("settings.api_keys.create.copy_clipboard")}
              openDelay={500}
              position="top"
            >
              <ActionIcon
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(secret!)
                    notifications.showMessage(
                      "settings.api_keys.create.copy_success",
                      Severity.SUCCESS,
                    )
                  } catch (error) {
                    if (error instanceof DOMException) {
                      notifications.showMessage(error.message, Severity.ERROR)
                    } else {
                      notifications.showMessage(
                        "settings.api_keys.create.copy_error",
                        Severity.ERROR,
                      )
                    }
                    console.error(error)
                  }
                }}
              >
                <Icon path={mdiContentCopy} size={1} />
              </ActionIcon>
            </Tooltip>
          </div>
          <div className={classes["success__actions"]}>
            <Button onClick={handleSuccessClose}>
              {t("common.actions.close")}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
