import { Symbol } from "@/components/common"
import BatteryBadge from "../BatteryBadge"
import ConnectionDot from "../ConnectionDot"
import { stringToHexColor } from "@/helpers/utils"
import type { Device } from "@/types/types"
import { Select, Text } from "@mantine/core"
import { mdiCheck } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useTranslation } from "react-i18next"
import classes from "./DevicesSelect.module.css"

interface DevicesSelectProps {
  devices: Device[]
  selectedDevice: Device | null
  callback: (device: Device | null) => void
  sharedDevices?: Device[] | null
  error?: string
  disableNoLocations?: boolean
}

export default function DevicesSelect({
  devices,
  selectedDevice,
  callback,
  sharedDevices = null,
  error = "",
  disableNoLocations = true,
}: DevicesSelectProps) {
  const { t } = useTranslation()

  const allDevices = [...devices, ...(sharedDevices ?? [])]

  const data = [
    {
      group: t("devices.select.personal"),
      items: devices.map((d) => ({
        label: d.name,
        value: d.id.toString(),
        disabled: disableNoLocations && d.latest_location === null,
      })),
    },
    ...(sharedDevices
      ? [
          {
            group: t("devices.shared"),
            items: sharedDevices.map((d) => ({
              label: d.name,
              value: d.id.toString(),
              disabled: disableNoLocations && d.latest_location === null,
            })),
          },
        ]
      : []),
  ]

  return (
    <Select
      placeholder={t("devices.select.devices")}
      data={data}
      value={selectedDevice?.id.toString() ?? null}
      onChange={(value) => {
        const device = allDevices.find((d) => d.id.toString() === value) || null
        callback(device)
      }}
      error={error}
      clearable
      searchable
      checkIconPosition="right"
      renderOption={({ option, checked }) => {
        const device = allDevices.find((d) => d.id.toString() === option.value)

        if (!device) return null

        return (
          <div className={classes["option"]}>
            <div className={classes["option__content"]}>
              <Symbol
                name={device.icon}
                color={device.color ?? stringToHexColor(device.name)}
              />
              <Text>{device.name}</Text>
              {device.latest_location?.battery && (
                <BatteryBadge
                  level={device.latest_location.battery}
                  charging={device.latest_location.charging}
                />
              )}
            </div>
            <div className={classes["option__status"]}>
              {device.is_connected && <ConnectionDot />}
              {checked && <Icon path={mdiCheck} size={0.75} />}
            </div>
          </div>
        )
      }}
    />
  )
}
