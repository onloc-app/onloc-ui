import SelectSettingTemplate from "@/types/settings/SelectSettingTemplate"
import type SettingTemplate from "@/types/settings/SettingTemplate"
import SwitchSettingTemplate from "@/types/settings/SwitchSettingTemplate"
import ToggleSettingTemplate from "@/types/settings/ToggleSettingTemplate"
import type { Setting } from "@/types/types"
import { Card, SegmentedControl, Select, Switch, Text } from "@mantine/core"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import classes from "./SettingCard.module.css"

interface SettingCardProps {
  setting: Setting | undefined
  settingTemplate: SettingTemplate
  onChange: (setting: Pick<Setting, "id" | "key" | "value">) => void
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

  const isSelect = settingTemplate instanceof SelectSettingTemplate

  useEffect(() => {
    if (setting?.value !== undefined) {
      setLocalValue(setting.value)
    } else if (isSelect) {
      setLocalValue(String(defaultValue))
    }
  }, [setting?.value, isSelect, defaultValue])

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

  if (settingTemplate instanceof ToggleSettingTemplate) {
    return (
      <Card withBorder>
        <div className={classes["toggle-card"]}>
          <Text>{t(desc)}</Text>
          {settingTemplate.options.length >= 2 && (
            <SegmentedControl
              value={localValue}
              onChange={(newValue) => {
                if (!newValue) return
                emitChange(newValue)
              }}
              data={settingTemplate.options.map(({ value, name }) => ({
                value,
                label: t(name),
              }))}
            />
          )}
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
            placeholder={
              settingTemplate.placeholder
                ? t(settingTemplate.placeholder)
                : undefined
            }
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
