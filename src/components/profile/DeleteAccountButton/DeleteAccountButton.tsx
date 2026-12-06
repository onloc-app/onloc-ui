import { deleteUser } from "@/api"
import { ConfirmModal } from "@/components/common"
import { useAuth } from "@/hooks/useAuth"
import { useNotifications } from "@/hooks/useNotifications"
import { Severity } from "@/types/enums"
import { Button } from "@mantine/core"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"

export default function DeleteAccountButton() {
  const auth = useAuth()
  const notifications = useNotifications()
  if (!auth || !auth.user) return null
  const user = auth.user
  const { t } = useTranslation()

  const [opened, setOpened] = useState(false)

  const deleteUserMutation = useMutation({
    mutationFn: () => deleteUser(user.id),
    onSuccess: () => auth.logoutAction(),
    onError: () =>
      notifications.showMessage(
        "profile.delete_account.error",
        Severity.ERROR,
      ),
  })

  const handleDeleteAccount = () => deleteUserMutation.mutate()
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  return (
    <>
      <Button color="error.5" onClick={handleOpen}>
        {t("profile.delete_account.title")}
      </Button>
      <ConfirmModal
        opened={opened}
        title={t("profile.delete_account.title")}
        description={t("profile.delete_account.description")}
        onClose={handleClose}
        onConfirm={handleDeleteAccount}
        destructive={true}
        confirmTimeout={5}
      />
    </>
  )
}
