import { getUser } from "@/api"
import { SERVER_URL } from "@/api/config"
import { Symbol } from "@/components/common"
import ConnectionDot from "../ConnectionDot"
import DeleteDeviceButton from "../DeleteDeviceButton"
import DeviceInformationBadges from "../DeviceInformationBadges"
import EditDeviceButton from "../EditDeviceButton"
import FlashDeviceButton from "../FlashDeviceButton"
import LockDeviceButton from "../LockDeviceButton"
import RingDeviceButton from "../RingDeviceButton"
import { formatISODate, stringToHexColor } from "@/helpers/utils"
import { useAuth } from "@/hooks/useAuth"
import { type Device, type User } from "@/types/types"
import {
  AccordionControl,
  AccordionItem,
  AccordionPanel,
  ActionIcon,
  Avatar,
  Skeleton,
  Text,
  Tooltip,
} from "@mantine/core"
import { mdiCompassOutline } from "@mdi/js"
import { Icon } from "@mdi/react"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import classes from "./DeviceAccordion.module.css"

interface DeviceAccordionProps {
  device: Device
}

interface LeftActionsProps {
  device: Device
}

interface RightActionsProps {
  user: User | null
  device: Device
}

function LeftActions({ device }: LeftActionsProps) {
  return (
    <div className={classes["panel__left-actions"]}>
      {device.can_ring && <RingDeviceButton device={device} />}
      {device.can_lock && <LockDeviceButton device={device} />}
      {device.can_flash && <FlashDeviceButton device={device} />}
    </div>
  )
}

function RightActions({ user, device }: RightActionsProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <div className={classes["panel__right-actions"]}>
      {device.latest_location && (
        <Tooltip
          label={t("devices.accordion.see_on_map")}
          openDelay={500}
          position="bottom"
        >
          <ActionIcon
            onClick={() => {
              navigate(`/map`, {
                state: { device_id: device.id },
              })
            }}
          >
            <Icon path={mdiCompassOutline} size={1} />
          </ActionIcon>
        </Tooltip>
      )}
      {user?.id === device.user_id && (
        <>
          <EditDeviceButton device={device} />
          <DeleteDeviceButton device={device} />
        </>
      )}
    </div>
  )
}

export default function DeviceAccordion({ device }: DeviceAccordionProps) {
  const auth = useAuth()
  const { user } = auth
  const { t } = useTranslation()

  const { data: sharedUser, isLoading: isSharedUserLoading } = useQuery<User>({
    queryKey: [device.user_id.toString()],
    queryFn: () => getUser(device.user_id),
    enabled: user?.id !== device.user_id,
  })

  const sharedUserAvatarUrl = sharedUser?.avatar?.url

  return (
    <AccordionItem className={classes["row"]} value={device.id.toString()}>
      <AccordionControl>
        <div className={classes["control"]}>
          <div className={classes["control__header"]}>
            <Symbol
              name={device.icon}
              color={device.color ?? stringToHexColor(device.name)}
              size={1.6}
            />
            <div className={classes["control__header__content"]}>
              <div className={classes["control__header__title"]}>
                <Text>{device.name}</Text>
                <div className={classes["control__header__info"]}>
                  <DeviceInformationBadges device={device} />
                </div>
              </div>
              {device.latest_location?.created_at && (
                <Text className={classes["control__created-at"]}>
                  {`${t("devices.accordion.latest_location")}: ${formatISODate(device.latest_location.created_at)}`}
                </Text>
              )}
            </div>
          </div>
          <div className={classes["control__status"]}>
            {device.is_connected && <ConnectionDot />}
            {user?.id !== device.user_id && (
              <Skeleton visible={isSharedUserLoading} circle>
                {sharedUser && (
                  <Tooltip label={sharedUser.username} position="left">
                    <Avatar
                      src={
                        sharedUserAvatarUrl &&
                        `${SERVER_URL}/${sharedUserAvatarUrl}`
                      }
                      name={sharedUser?.username}
                    />
                  </Tooltip>
                )}
              </Skeleton>
            )}
          </div>
        </div>
      </AccordionControl>
      <AccordionPanel>
        <div className={classes["panel"]}>
          <LeftActions device={device} />
          <Text className={classes["panel__id"]}>ID: {device.id}</Text>
          <RightActions user={user} device={device} />
        </div>
      </AccordionPanel>
    </AccordionItem>
  )
}
