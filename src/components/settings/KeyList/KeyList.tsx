import { getApiKeys } from "@/api"
import CreateApiKeyButton from "../CreateApiKeyButton"
import KeyRow from "../KeyRow"
import type { ApiKey } from "@/types/types"
import { Skeleton, Title } from "@mantine/core"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import classes from "./KeyList.module.css"
import { useMemo } from "react"

export default function KeyList() {
  const { t } = useTranslation()

  const { data: apiKeys = [], isLoading: isApiKeysLoading } = useQuery<
    ApiKey[]
  >({
    queryKey: ["api_keys"],
    queryFn: getApiKeys,
  })

  const sortedKeys = useMemo(() => {
    if (!apiKeys) return []
    return [...apiKeys].sort((a, b) => a.name.localeCompare(b.name))
  }, [apiKeys])

  return (
    <>
      <div className={classes["container"]}>
        <div className={classes["header"]}>
          <Title>{t("settings.api_keys.title")}</Title>
          <CreateApiKeyButton />
        </div>
        <div className={classes["list"]}>
          {!isApiKeysLoading ? (
            sortedKeys.map((apiKey) => {
              return <KeyRow key={apiKey.id} apiKey={apiKey} /> // TODO: translations and passing secret to the right row to show it after creation
            })
          ) : (
            <Skeleton height={64} />
          )}
        </div>
      </div>
    </>
  )
}
