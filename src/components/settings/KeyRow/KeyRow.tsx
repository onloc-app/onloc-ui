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

  const expireDate = apiKey.expire_at ? dayjs(apiKey.expire_at) : null
  const isExpired = expireDate ? expireDate.isBefore(dayjs()) : false

  return (
    <Paper withBorder>
      <div className={classes["container"]}>
        <div className={classes["header"]}>
          <div className={classes["header__information"]}>
            <Title className={classes["header__information__name"]}>
              {apiKey.name}
            </Title>
            <Text className={classes["header__information__date"]}>
              {expireDate
                ? t(
                    isExpired
                      ? "settings.api_keys.expired"
                      : "settings.api_keys.expires",
                    {
                      time: expireDate.fromNow(),
                    },
                  )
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
