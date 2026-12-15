import { getStatus } from "@/api"
import axios from "axios"
import { version } from "../../package.json"

export async function isServerOutdated(): Promise<boolean> {
  const status = await getStatus()
  const { data: uiRelease } = await axios.get(
    "https://api.github.com/repos/onloc-app/onloc-ui/releases/latest",
  )
  const { data: apiRelease } = await axios.get(
    "https://api.github.com/repos/onloc-app/onloc-api/releases/latest",
  )

  if (!status || !uiRelease || !apiRelease) return false

  const apiTagName = apiRelease.tag_name as string
  const uiTagName = uiRelease.tag_name as string

  if (
    status.version !== apiTagName.substring(1) ||
    version !== uiTagName.substring(1)
  )
    return true

  return false
}
