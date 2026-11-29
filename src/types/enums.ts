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

export type Severity = "success" | "info" | "warning" | "error"

export const Severity = {
  SUCCESS: "success",
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
} as const

export type Sort = "name" | "latest_location"

export const Sort = {
  NAME: "name" as Sort,
  LATEST_LOCATION: "latest_location" as Sort,
}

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

export type NavOptions =
  | "dashboard"
  | "map"
  | "devices"
  | "profile"
  | "admin"
  | "settings"
  | "connections"

export const NavOptions = {
  DASHBOARD: "dashboard",
  MAP: "map",
  DEVICES: "devices",
  PROFILE: "profile",
  ADMIN: "admin",
  SETTINGS: "settings",
  CONNECTIONS: "connections",
} as const

export type SettingType = "switch" | "toggle" | "select"

export const SettingType = {
  SWITCH: "switch",
  TOGGLE: "toggle",
  SELECT: "select",
} as const

export type CrudAction = "create" | "update" | "delete"

export const CrudAction = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
} as const

export type MapProjection = "mercator" | "globe"

export const MapProjection = {
  MERCATOR: "mercator",
  GLOBE: "globe",
} as const

export type PreferencesKey =
  | "default_projection"
  | "map_animations"
  | "cluster_locations"

export const PreferencesKey = {
  DEFAULT_PROJECTION: "default_projection",
  MAP_ANIMATIONS: "map_animations",
  CLUSTER_LOCATIONS: "cluster_locations",
} as const

export type DeviceType = "tracker" | "mobile_app"

export const DeviceType = {
  TRACKER: "tracker",
  MOBILE_APP: "mobile_app",
} as const

export type ConnectionStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED"

export const ConnectionStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  BLOCKED: "BLOCKED",
} as const
