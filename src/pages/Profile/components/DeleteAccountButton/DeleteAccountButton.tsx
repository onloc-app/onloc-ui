import { deleteUser } from "@/api"
import { ConfirmModal } from "@/components"
import { useAuth } from "@/hooks/useAuth"
import { Severity } from "@/types/enums"
import { Button } from "@mantine/core"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"

// TODO i18n strings

export default function DeleteAccountButton() {
  const auth = useAuth()
  if (!auth || !auth.user) return null
  const user = auth.user
  const { t } = useTranslation()

  const [opened, setOpened] = useState(false)

  const deleteUserMutation = useMutation({
    mutationFn: () => deleteUser(user.id),
    onSuccess: () => auth.logoutAction(),
    onError: () =>
      auth.throwMessage(
        "components.delete_account_button.error",
        Severity.ERROR,
      ),
  })

  const handleDeleteAccount = () => {
    deleteUserMutation.mutate()
  }

  const handleOpen = () => {
    setOpened(true)
  }
  const handleClose = () => {
    setOpened(false)
  }

  return (
    <>
      <Button color="error.5" onClick={handleOpen}>
        {t("components.delete_account_button.title")}
      </Button>
      <ConfirmModal
        opened={opened}
        title={t("components.delete_account_button.title")}
        description={t("components.delete_account_button.description")}
        onClose={handleClose}
        onConfirm={handleDeleteAccount}
        confirmLabel={t("components.delete_account_button.delete")}
        confirmTimeout={5}
      />
    </>
  )
}
