import type { DeviceShare } from "@/types/types"
import api from "../apiClient"

const ENDPOINT = "/deviceshares"

export async function getDeviceShares(): Promise<DeviceShare[]> {
  const { data } = await api.get(ENDPOINT)
  return data.device_shares
}

export async function postDeviceShare(
  deviceShare: Partial<DeviceShare>,
): Promise<DeviceShare> {
  const { data } = await api.post(ENDPOINT, {
    connection_id: deviceShare.connection_id?.toString(),
    device_id: deviceShare.device_id?.toString(),
    can_ring: deviceShare.can_ring,
    can_lock: deviceShare.can_lock,
    can_flash: deviceShare.can_flash,
  })
  return data.device_share
}

export async function deleteDeviceShare(id: bigint): Promise<void> {
  await api.delete(`${ENDPOINT}/${id}`)
}
