import type { ApiKey } from "@/types/types"
import { Paper, Text, Title } from "@mantine/core"
import DeleteApiKeyButton from "../DeleteApiKeyButton"
import classes from "./KeyRow.module.css"
import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { useTranslation } from "react-i18next"
import clsx from "clsx"
import { mdiAlertOutline } from "@mdi/js"
import { Icon } from "@mdi/react"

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
        <div className={classes["container__information"]}>
          <div className={classes["title"]}>
            {isExpired && (
              <Icon
                className={classes["title__expiredIcon"]}
                path={mdiAlertOutline}
                size={1}
              />
            )}
            <Title className={classes["title__name"]}>{apiKey.name}</Title>
          </div>
          <Text
            className={clsx(
              classes["date"],
              isExpired ? classes["date__expired"] : undefined,
            )}
          >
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
        <div className={classes["container__actions"]}>
          <DeleteApiKeyButton apiKey={apiKey} />
        </div>
      </div>
    </Paper>
  )
}
