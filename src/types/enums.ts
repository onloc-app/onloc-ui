import {
  mdiCellphone,
  mdiDesktopTowerMonitor,
  mdiLaptop,
  mdiMapMarker,
  mdiMonitor,
  mdiSatelliteVariant,
  mdiSpaceStation,
  mdiTablet,
} from "@mdi/js"

type ValueOf<T> = T[keyof T]

export const Severity = {
  SUCCESS: "success",
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
} as const
export type Severity = ValueOf<typeof Severity>

export const Sort = {
  NAME: "name",
  LATEST_LOCATION: "latest_location",
} as const
export type Sort = ValueOf<typeof Sort>

export const AvailableIcons: Record<string, string> = {
  place: mdiMapMarker,
  cellphone: mdiCellphone,
  desktop: mdiDesktopTowerMonitor,
  laptop: mdiLaptop,
  monitor: mdiMonitor,
  tablet: mdiTablet,
  space_station: mdiSpaceStation,
  satellite_variant: mdiSatelliteVariant,
}

export const NavOptions = {
  DASHBOARD: "dashboard",
  MAP: "map",
  DEVICES: "devices",
  PROFILE: "profile",
  ADMIN: "admin",
  SETTINGS: "settings",
  CONNECTIONS: "connections",
} as const
export type NavOptions = ValueOf<typeof NavOptions>

export const CrudAction = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
} as const
export type CrudAction = ValueOf<typeof CrudAction>

export const MapProjection = {
  MERCATOR: "mercator",
  GLOBE: "globe",
} as const
export type MapProjection = ValueOf<typeof MapProjection>

export const SettingsKey = {
  REGISTRATION: "registration",
  DEFAULT_TIER: "default_tier",
} as const
export type SettingsKey = ValueOf<typeof SettingsKey>

export const PreferencesKey = {
  DEFAULT_PROJECTION: "default_projection",
  MAP_ANIMATIONS: "map_animations",
  CLUSTER_LOCATIONS: "cluster_locations",
} as const
export type PreferencesKey = ValueOf<typeof PreferencesKey>

export const DeviceType = {
  TRACKER: "tracker",
  MOBILE_APP: "mobile_app",
} as const
export type DeviceType = ValueOf<typeof DeviceType>

export const ConnectionStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  BLOCKED: "BLOCKED",
} as const
export type ConnectionStatus = ValueOf<typeof ConnectionStatus>
