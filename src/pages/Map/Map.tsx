import {
  BottomActions,
  CustomAttribution,
  DeviceMarkers,
  EndActions,
  GeolocationMarker,
  LocationHistoryMarkers,
  MapCanvas,
  StartActions,
  TopActions,
  WebGLWarning,
} from "@/components/map"
import { useColorMode } from "@/contexts/theme/ThemeContext"
import { isAllowedHour } from "@/helpers/utils"
import { isWebglSupported } from "@/helpers/webgl"
import { useAuth } from "@/hooks/useAuth"
import useClusters from "@/hooks/useClusters"
import useDateRange from "@/hooks/useDateRange"
import useMapData from "@/hooks/useMapData"
import { useSettings } from "@/hooks/useSettings"
import { MapProjection } from "@/types/enums"
import { type Device, type Location } from "@/types/types"
import { Skeleton } from "@mantine/core"
import dayjs from "dayjs"
import { throttle } from "lodash"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import MapGL, { type MapRef } from "react-map-gl/maplibre"
import { useLocation } from "react-router-dom"
import classes from "./Map.module.css"
import fitBounds, { listLatestLocations } from "@/helpers/location"

export default function Map() {
  const location = useLocation()
  const { device_id } = location.state || {}
  const mapRef = useRef<MapRef>(null)
  const { resolvedMode } = useColorMode()
  const { defaultProjection, mapAnimations } = useSettings()
  const { user } = useAuth()

  const [viewState, setViewState] = useState({
    bounds: [0, 0, 0, 0],
    zoom: 0,
  })
  const [isMapLoaded, setIsMapLoaded] = useState<boolean>(false)
  const [shouldFitBounds, setShouldFitBounds] = useState<boolean>(false)
  const [isAttributionOpened, setIsAttributionOpened] = useState<boolean>(false)
  const [isOnCurrentLocation, setIsOnCurrentLocation] = useState<boolean>(false)

  // Map projection setting
  const [mapProjection, setMapProjection] =
    useState<MapProjection>(defaultProjection)
  useEffect(() => {
    if (!isMapLoaded) return
    setMapProjection(defaultProjection)
  }, [defaultProjection, isMapLoaded])

  // Shared devices avatar setting
  const [showAvatars, setShowAvatars] = useState(true)

  // Locations tuning
  const dateRange = useDateRange()
  const { startDate, setStartDate, endDate, setEndDate, isDateRange } =
    dateRange
  const [restrictedHours, setRestrictedHours] = useState<
    [number, number] | null
  >(null)

  const [selectedDeviceId, setSelectedDeviceId] = useState<bigint | null>(null)

  // Load data
  const {
    devices,
    isDevicesLoading,
    sharedDevices,
    sharedUsers,
    locations,
    availableDates,
    userGeolocation,
  } = useMapData(selectedDeviceId, startDate, endDate, isDateRange)

  // Set selected device based on selected device id
  const selectedDevice = useMemo<Device | null>(() => {
    const device = [...devices, ...sharedDevices].find(
      (device) => device.id === selectedDeviceId,
    )
    return device ?? null
  }, [devices, sharedDevices, selectedDeviceId])

  // Selects a device
  const selectDevice = useCallback(
    (deviceId: bigint | null) => {
      setSelectedDeviceId(deviceId)
      setSelectedLocationId(null)
      setShouldFitBounds(true)

      // Reset restricted hours
      setRestrictedHours(null)

      const device = [...devices, ...sharedDevices].find(
        (d) => d.id === deviceId,
      )
      if (device?.latest_location) {
        const date = dayjs(device.latest_location.created_at)
        setStartDate(date)
        setEndDate(date)
      }
    },
    [devices, sharedDevices, setStartDate, setEndDate],
  )

  // Set allowed hours, syncs with locations changes
  const allowedHours = useMemo<number[]>(() => {
    return [...new Set(locations.map((l) => dayjs(l.created_at).hour()))].sort(
      (a, b) => a - b,
    )
  }, [locations])

  useEffect(() => {
    if (allowedHours.length === 0) {
      setRestrictedHours(null)
      return
    }
    setRestrictedHours((current) => {
      if (!current)
        return [allowedHours[0], allowedHours[allowedHours.length - 1]]
      return [
        Math.max(current[0], allowedHours[0]),
        Math.min(current[1], allowedHours[allowedHours.length - 1]),
      ]
    })
  }, [allowedHours])

  const firstLoad = useRef<boolean>(true)
  const firstLocate = useRef<boolean>(true)

  // Auto-focus
  const [autoFocus, setAutoFocus] = useState(false)
  const handleToggleAutoFocus = (value: boolean) => {
    setAutoFocus(value)
    if (!selectedDevice?.latest_location) return
    if (value) {
      const location = filteredLocations.find(
        (l) => l.id === selectedDevice.latest_location?.id,
      )
      if (location) handleChangeLocation(location)
    }
  }

  /**
   * Filter locations to only show valid ones and include the user's current location.
   * Example: locations that are in the user's selected date and time frame.
   */
  const filteredLocations = useMemo<Location[]>(() => {
    if (selectedDeviceId) {
      if (!locations) return []

      const deviceLocations = locations.filter(
        (l) => l.device_id === selectedDeviceId,
      )

      if (!restrictedHours) return deviceLocations

      let formattedRestrictedHours = restrictedHours

      if (isDateRange) {
        formattedRestrictedHours = [0, 23]
      }

      return deviceLocations.filter((l) =>
        l.created_at
          ? isAllowedHour(l.created_at, formattedRestrictedHours)
          : false,
      )
    } else {
      const latestLocations = listLatestLocations([
        ...devices,
        ...sharedDevices,
      ])
      if (!latestLocations) return []

      // Include the user's current position
      if (userGeolocation) {
        const timestamp = new Date(userGeolocation.timestamp).toISOString()
        latestLocations.push({
          id: -1n,
          device_id: -1n,
          accuracy: userGeolocation.coords.accuracy ?? null,
          altitude: userGeolocation.coords.altitude ?? null,
          altitude_accuracy: userGeolocation.coords.altitudeAccuracy ?? null,
          longitude: userGeolocation.coords.longitude,
          latitude: userGeolocation.coords.latitude,
          bearing: userGeolocation.coords.heading ?? null,
          bearing_accuracy_degrees: null,
          speed: userGeolocation.coords.speed ?? null,
          speed_accuracy: null,
          provider: null,
          battery: null,
          charging: null,
          created_at: timestamp,
          updated_at: timestamp,
        })
      }

      return latestLocations
    }
  }, [
    restrictedHours,
    locations,
    devices,
    sharedDevices,
    selectedDeviceId,
    userGeolocation,
    isDateRange,
  ])

  // Selected location
  const [selectedLocationId, setSelectedLocationId] = useState<bigint | null>(
    null,
  )
  const selectedLocation = useMemo(() => {
    if (!selectedLocationId) return null
    return filteredLocations.find((l) => l.id === selectedLocationId) ?? null
  }, [selectedLocationId, filteredLocations])

  // Cluster hook to pack a bunch of closely located markers together.
  const { clusters: pastLocationClusters, index: pastLocationClustersIndex } =
    useClusters(filteredLocations, viewState.bounds, viewState.zoom)

  // Clusters for the latest locations (no device selected).
  const {
    clusters: latestLocationClusters,
    index: latestLocationClustersIndex,
  } = useClusters(
    [...devices, ...sharedDevices]
      .map((d) => d.latest_location)
      .filter(Boolean) as Location[],
    viewState.bounds,
    viewState.zoom,
    24,
  )

  const handleChangeLocation = useCallback(
    (location: Location) => {
      mapRef.current?.flyTo({
        center: [location.longitude, location.latitude],
        zoom: 18,
        bearing: 0,
        pitch: 0,
        animate: mapAnimations,
      })
      setSelectedLocationId(location.id)
    },
    [mapAnimations],
  )

  /**
   * The logic to execute when the map moves.
   */
  const handleMapMove = useMemo(
    () =>
      throttle(() => {
        if (mapRef.current) {
          setViewState({
            bounds: mapRef.current.getBounds().toArray().flat(),
            zoom: mapRef.current.getZoom(),
          })
        }
      }, 200),
    [],
  )

  const webglSupported = useMemo(() => isWebglSupported(), [])

  /**
   * Executes only on the first load.
   * Executes only if devices are present.
   * Executes only if the map is loaded.
   *
   * Sets the selected device if an ID for it came with the
   * parameters or sets the only device with a location
   * as the selected one.
   */
  useEffect(() => {
    if (!firstLoad.current) return
    if (!isMapLoaded) return

    const allDevices = [...devices, ...sharedDevices]
    if (allDevices.length === 0) return

    const devicesWithLocation = allDevices.filter(
      (device) => device.latest_location,
    )

    const fromParam = !!device_id

    const device = fromParam
      ? (devicesWithLocation.find((device) => device.id === device_id) ?? null)
      : devicesWithLocation.length === 1
        ? devicesWithLocation[0]
        : null

    if (device?.id && (fromParam || device?.user_id === user?.id)) {
      selectDevice(device.id)
    }

    setShouldFitBounds(true)

    firstLoad.current = false
  }, [
    device_id,
    devices,
    sharedDevices,
    isMapLoaded,
    filteredLocations,
    selectDevice,
    user?.id,
  ])

  /**
   * Moves the map to fit the bounds when locations change.
   * Handles auto-focus
   */
  useEffect(() => {
    if (!isMapLoaded || !shouldFitBounds) return
    if (!filteredLocations || filteredLocations.length === 0) return
    if (!mapRef.current) return

    fitBounds(
      mapRef.current,
      filteredLocations,
      !firstLocate.current && mapAnimations,
    )

    setShouldFitBounds(false)
  }, [
    isMapLoaded,
    filteredLocations,
    shouldFitBounds,
    mapAnimations,
    selectedDevice,
    autoFocus,
    handleChangeLocation,
  ])

  /**
   * Handle auto-focus logic
   */
  useEffect(() => {
    if (!autoFocus || !selectedDevice?.latest_location || !isMapLoaded) return

    const location = filteredLocations.find(
      (l) => l.id === selectedDevice.latest_location?.id,
    )
    if (location) handleChangeLocation(location)
  }, [selectedDevice?.latest_location, autoFocus, isMapLoaded])

  /**
   * Unselects the selected location when the date changes
   */
  useEffect(() => {
    if (
      selectedLocation &&
      filteredLocations.length > 0 &&
      !filteredLocations.some(
        (location) => location.id === selectedLocation?.id,
      )
    ) {
      setSelectedLocationId(null)
    }
  }, [selectedLocation, filteredLocations])

  return (
    <div className={classes["container"]}>
      {webglSupported ? (
        <Skeleton visible={!isMapLoaded && !isDevicesLoading}>
          <MapGL
            ref={mapRef}
            style={{
              borderRadius: "var(--mantine-radius-md)",
            }}
            mapStyle={
              resolvedMode === "dark" ? "/maps/dark.json" : "/maps/light.json"
            }
            projection={mapProjection}
            attributionControl={false}
            onLoad={() => setIsMapLoaded(true)}
            onMoveStart={() => {
              setIsAttributionOpened(false)
              setIsOnCurrentLocation(false)
            }}
            onMove={handleMapMove}
          >
            <CustomAttribution
              className={classes["attribution"]}
              open={isAttributionOpened}
              direction="left"
              onClick={() => setIsAttributionOpened((prev) => !prev)}
            />

            <MapCanvas
              className={classes["canvas"]}
              startBox={() => (
                <StartActions
                  locations={filteredLocations}
                  mapProjection={mapProjection}
                  onMapProjectionClick={setMapProjection}
                  isOnCurrentLocation={isOnCurrentLocation}
                  onCurrentLocationClick={setIsOnCurrentLocation}
                />
              )}
              endBox={() => {
                return (
                  <EndActions
                    selectedDevice={selectedDevice}
                    locations={filteredLocations}
                    availableDates={availableDates}
                    dateRange={dateRange}
                    autoFocus={autoFocus}
                    onAutoFocusToggle={handleToggleAutoFocus}
                    showAvatars={showAvatars}
                    onShowAvatarsToggle={setShowAvatars}
                  />
                )
              }}
              topBox={() => (
                <TopActions
                  selectedDevice={selectedDevice}
                  selectedLocation={selectedLocation}
                  onDeviceSelected={(device) => {
                    selectDevice(device?.id ?? null)
                    firstLocate.current = false
                  }}
                  onLocationUnselected={() => setSelectedLocationId(null)}
                />
              )}
              bottomBox={() => (
                <BottomActions
                  locations={filteredLocations}
                  selectedDevice={selectedDevice}
                  selectedLocation={selectedLocation}
                  onLocationChange={handleChangeLocation}
                  allowedHours={allowedHours}
                  onHoursChange={(hours) => {
                    setRestrictedHours(hours)
                  }}
                  isDateRange={isDateRange}
                />
              )}
            />

            {/* User's current location */}
            {userGeolocation && (
              <GeolocationMarker
                onClick={() => {
                  mapRef.current?.flyTo({
                    center: [
                      userGeolocation.coords.longitude,
                      userGeolocation.coords.latitude,
                    ],
                    zoom: 18,
                    bearing: 0,
                    pitch: 0,
                    animate: mapAnimations,
                  })
                  setIsOnCurrentLocation(true)
                  firstLocate.current = false
                }}
              />
            )}

            {/* Display markers for every device with a latest location */}
            {!selectedDevice && (
              <DeviceMarkers
                clusters={latestLocationClusters}
                clusterIndex={latestLocationClustersIndex}
                devices={devices}
                sharedDevices={sharedDevices}
                sharedUsers={sharedUsers}
                showAvatars={showAvatars}
                mapRef={mapRef.current}
                mapAnimations={mapAnimations}
                onDeviceSelect={(device) => {
                  selectDevice(device.id)
                  firstLocate.current = false
                }}
              />
            )}

            {/* Markers for the selected device's past locations */}
            {selectedDevice && (
              <LocationHistoryMarkers
                clusters={pastLocationClusters}
                clusterIndex={pastLocationClustersIndex}
                selectedDevice={selectedDevice}
                selectedLocation={selectedLocation}
                onLocationSelect={handleChangeLocation}
                locations={filteredLocations}
                mapRef={mapRef.current}
                mapAnimations={mapAnimations}
              />
            )}
          </MapGL>
        </Skeleton>
      ) : (
        <WebGLWarning />
      )}
    </div>
  )
}
