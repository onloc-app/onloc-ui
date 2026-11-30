import SelectSettingTemplate from "@/types/settings/SelectSettingTemplate"
import type SettingTemplate from "@/types/settings/SettingTemplate"
import SwitchSettingTemplate from "@/types/settings/SwitchSettingTemplate"
import type { Setting } from "@/types/types"
import { Card, Select, Switch, Text } from "@mantine/core"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import classes from "./SettingCard.module.css"

interface SettingCardProps {
  setting: Setting | undefined
  settingTemplate: SettingTemplate
  onChange: (setting: Setting) => void
}

export default function SettingCard({
  setting,
  settingTemplate,
  onChange,
}: SettingCardProps) {
  const { t } = useTranslation()
  const { key, desc, defaultValue } = settingTemplate

  const [localValue, setLocalValue] = useState<string>(
    setting?.value ?? String(defaultValue),
  )

  useEffect(() => {
    if (setting?.value !== undefined) {
      setLocalValue(setting.value)
    } else if (settingTemplate instanceof SelectSettingTemplate) {
      setLocalValue(settingTemplate.defaultValue)
    }
  }, [setting, settingTemplate])

  const emitChange = (value: string) => {
    setLocalValue(value)
    onChange({
      id: setting?.id || -1n,
      key: setting?.key || key,
      value,
    })
  }

  if (settingTemplate instanceof SwitchSettingTemplate) {
    return (
      <Card withBorder>
        <div className={classes["switch-card"]}>
          <Text>{t(desc)}</Text>
          <Switch
            checked={localValue === "true"}
            onChange={(event) => {
              emitChange(event.target.checked ? "true" : "false")
            }}
          />
        </div>
      </Card>
    )
  }

  if (settingTemplate instanceof SelectSettingTemplate) {
    const selectOptions = settingTemplate.options.map((option) => ({
      label: t(option.name),
      value: option.value,
    }))

    return (
      <Card withBorder>
        <div className={classes["select-card"]}>
          <Text>{t(desc)}</Text>
          <Select
            placeholder={t("pages.admin.settings.select_label")}
            data={selectOptions}
            value={localValue || null}
            onChange={(value) => {
              emitChange(value || settingTemplate.defaultValue)
            }}
            checkIconPosition="right"
            clearable
          />
        </div>
      </Card>
    )
  }

  return null
}
