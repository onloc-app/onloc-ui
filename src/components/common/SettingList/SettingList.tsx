import SettingCard from "../SettingCard"
import type { Preference, Setting } from "@/types/types"
import { Skeleton, Title } from "@mantine/core"
import classes from "./SettingList.module.css"
import type SettingTemplate from "@/types/settings/SettingTemplate"

interface SettingListProps {
  name: string
  settings: Setting[] | Preference[]
  settingTemplates: SettingTemplate[]
  isLoading?: boolean
  onChange: (key: string, value: string) => void
}

export default function SettingList({
  name,
  settings,
  settingTemplates,
  isLoading = false,
  onChange,
}: SettingListProps) {
  return (
    <div className={classes["container"]}>
      <Title>{name}</Title>
      <div className={classes["list"]}>
        {!isLoading ? (
          settingTemplates.map((settingTemplate) => {
            const setting = settings.find(
              (setting: Setting) => setting.key === settingTemplate.key,
            )
            return (
              <SettingCard
                key={settingTemplate.key}
                value={setting?.value}
                settingTemplate={settingTemplate}
                onChange={(value) => onChange(settingTemplate.key, value)}
              />
            )
          })
        ) : (
          <Skeleton height={64} />
        )}
      </div>
    </div>
  )
}
