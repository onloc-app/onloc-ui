import { getDeviceShares, getDevices, postDeviceShare } from "@/api"
import { DevicesSelect } from "@/components/devices"
import { type Connection, type Device, type DeviceShare } from "@/types/types"
import { ActionIcon, Button, Modal, Switch, Tooltip } from "@mantine/core"
import { mdiPlus } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState, type SubmitEventHandler } from "react"
import { useTranslation } from "react-i18next"
import classes from "./AddSharedDeviceButton.module.css"

interface AddSharedDeviceButtonProps {
  connection: Connection
}

export default function AddSharedDeviceButton({
  connection,
}: AddSharedDeviceButtonProps) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { data: devices = [] } = useQuery<Device[]>({
    queryKey: ["devices"],
    queryFn: getDevices,
  })

  const { data: deviceShares = [] } = useQuery<DeviceShare[]>({
    queryKey: ["device_shares"],
    queryFn: getDeviceShares,
  })

  const unaddedDevices = useMemo<Device[]>(() => {
    let filteredDevices = [...devices]

    deviceShares.forEach((deviceShare) => {
      if (connection.id !== deviceShare.connection_id) return

      const device = deviceShare.device
      if (device) {
        filteredDevices = filteredDevices.filter((d) => d.id !== device.id)
      }
    })

    return filteredDevices
  }, [devices, deviceShares, connection])

  const postDeviceShareMutation = useMutation({
    mutationFn: (deviceShare: Partial<DeviceShare>) =>
      postDeviceShare(deviceShare),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["device_shares"],
      })
      queryClient.invalidateQueries({
        queryKey: ["shared_devices"],
      })
      handleReset()
      handleClose()
    },
  })

  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)
  const [canRing, setCanRing] = useState(false)
  const [canLock, setCanLock] = useState(false)
  const [canFlash, setCanFlash] = useState(false)

  const [opened, setOpened] = useState(false)
  const handleOpen = () => setOpened(true)
  const handleClose = () => setOpened(false)

  const handleReset = () => {
    setSelectedDevice(null)
    setCanRing(false)
    setCanLock(false)
    setCanFlash(false)
  }

  const handleAddSharedDevice: SubmitEventHandler = (e?) => {
    e?.preventDefault()

    if (!selectedDevice) return

    const newDeviceShare = {
      connection_id: connection.id,
      device_id: selectedDevice.id,
      can_ring: canRing,
      can_lock: canLock,
      can_flash: canFlash,
    }
    postDeviceShareMutation.mutate(newDeviceShare)
  }

  if (!devices || devices.length < 1) return

  return (
    <>
      <Tooltip
        label={t("connections.share_device.title")}
        openDelay={500}
        position="right"
      >
        <ActionIcon size="lg" onClick={handleOpen}>
          <Icon path={mdiPlus} size={1} />
        </ActionIcon>
      </Tooltip>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={t("connections.share_device.title")}
        centered
      >
        <form className={classes["form"]} onSubmit={handleAddSharedDevice}>
          <div className={classes["form__content"]}>
            <DevicesSelect
              devices={unaddedDevices}
              selectedDevice={selectedDevice}
              callback={setSelectedDevice}
              disableNoLocations={false}
            />
            <Switch
              label={t("devices.permissions.can_ring")}
              checked={canRing}
              onChange={(e) => setCanRing(e.target.checked)}
            />
            <Switch
              label={t("devices.permissions.can_lock")}
              checked={canLock}
              onChange={(e) => setCanLock(e.target.checked)}
            />
            <Switch
              label={t("devices.permissions.can_flash")}
              checked={canFlash}
              onChange={(e) => setCanFlash(e.target.checked)}
            />
          </div>
          <div className={classes["form__actions"]}>
            <Button variant="subtle" onClick={handleClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button type="submit" disabled={!selectedDevice}>
              {t("common.actions.add")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
