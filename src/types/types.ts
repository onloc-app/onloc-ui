import type { ConnectionStatus, CrudAction } from "@/types/enums"

export interface Device {
  id: bigint
  user_id: bigint
  name: string
  color: string | null
  icon: string | null
  can_ring: boolean
  can_lock: boolean
  can_flash: boolean
  created_at: string
  updated_at: string
  latest_location?: Location | null
  device_share?: DeviceShare | null
  is_connected?: boolean
}

export interface Location {
  id: bigint
  device_id: bigint
  accuracy: number | null
  altitude: number | null
  altitude_accuracy: number | null
  latitude: number
  longitude: number
  bearing: number | null
  bearing_accuracy_degrees: number | null
  speed: number | null
  speed_accuracy: number | null
  provider: string | null
  battery: number | null
  charging: boolean | null
  created_at: string
  updated_at: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterCredentials {
  username: string
  password: string
}

export interface User {
  id: bigint
  username: string
  password?: string
  password_confirmation?: string
  admin: boolean
  created_at: string
  updated_at: string
  tier?: Tier | null
  number_of_devices?: number
  number_of_locations?: number
  avatar?: Avatar | null
}

export interface Setting {
  id: bigint
  key: string
  value: string
  created_at: string
  updated_at: string
}

export interface Preference {
  id: bigint
  user_id: bigint
  key: string
  value: string
  created_at: string
  updated_at: string
}

export interface Session {
  id: bigint
  user_id: bigint
  token: string
  agent: string | null
  created_at: string
  updated_at: string
}

export interface ApiKey {
  id: bigint
  user_id: bigint
  name: string
  expire_at?: string | null
  created_at: string
  updated_at: string
}

export interface Tier {
  id: bigint
  order_rank: number | null
  name: string
  max_devices: number | null
  created_at: string
  updated_at: string
}

export interface UserTier {
  id: bigint
  user_id: bigint
  tier_id: bigint
  created_at: string
  updated_at: string
}

export interface SocketLocationChange {
  action: CrudAction
  locations: Location[]
}

export interface Connection {
  id: bigint
  requester_id: bigint
  addressee_id: bigint
  status: ConnectionStatus
  created_at: string
  updated_at: string
  requester?: User
  addressee?: User
}

export interface DeviceShare {
  id: bigint
  connection_id: bigint
  device_id: bigint
  user_id: bigint
  can_ring: boolean
  can_lock: boolean
  can_flash: boolean
  created_at: string
  updated_at: string
  device?: Device
}

export interface Avatar {
  id: bigint
  user_id: bigint
  url: string
  created_at: string
  updated_at: string
}
