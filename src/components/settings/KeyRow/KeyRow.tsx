import type { ApiKey } from "@/types/types"
import { Paper, Text, Title } from "@mantine/core"
import DeleteApiKeyButton from "../DeleteApiKeyButton"
import classes from "./KeyRow.module.css"
import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { useTranslation } from "react-i18next"

interface KeyRowProps {
  apiKey: ApiKey
}

dayjs.extend(relativeTime)

export default function KeyRow({ apiKey }: KeyRowProps) {
  const { t } = useTranslation()

  return (
    <Paper withBorder>
      <div className={classes["container"]}>
        <div className={classes["header"]}>
          <div className={classes["header__information"]}>
            <Title className={classes["header__information__name"]}>
              {apiKey.name}
            </Title>
            <Text className={classes["header__information__date"]}>
              {apiKey.expire_at
                ? t("settings.api_keys.expires_in", {
                    time: dayjs(apiKey.expire_at).fromNow(true),
                  })
                : t("settings.api_keys.never_expires")}
            </Text>
          </div>
          <div className={classes["header__actions"]}>
            <DeleteApiKeyButton apiKey={apiKey} />
          </div>
        </div>
      </div>
    </Paper>
  )
}
