import { stringToHexColor } from "@/helpers/utils"
import type { Device, Location } from "@/types/types"
import { memo, useCallback, useMemo } from "react"
import type { MapRef } from "react-map-gl/maplibre"
import Supercluster, {
  type AnyProps,
  type ClusterFeature,
  type PointFeature,
} from "supercluster"
import AccuracyMarker from "../AccuracyMarker"
import ClusterMarker from "../ClusterMarker"
import DirectionLines from "../../DirectionLines"
import PastLocationMarker from "../PastLocationMarker"
import { useSettings } from "@/hooks/useSettings"

interface LocationHistoryMarkersProps {
  clusters: (ClusterFeature<AnyProps> | PointFeature<AnyProps>)[]
  clusterIndex: Supercluster<AnyProps, AnyProps>
  selectedDevice: Device
  selectedLocation: Location | null
  onLocationSelect: (location: Location) => void
  locations: Location[]
  mapRef: MapRef | null
  mapAnimations: boolean
}

function LocationHistoryMarkers({
  clusters,
  clusterIndex,
  selectedDevice,
  selectedLocation,
  onLocationSelect,
  locations,
  mapRef,
  mapAnimations,
}: LocationHistoryMarkersProps) {
  const { clusterLocations } = useSettings()

  const color = useMemo(
    () => selectedDevice.color ?? stringToHexColor(selectedDevice.name),
    [selectedDevice.color, selectedDevice.name],
  )

  const handleLocationSelect = useCallback(
    (location: Location) => {
      onLocationSelect(location)
    },
    [onLocationSelect],
  )

  const latestLocation = useMemo(
    () => locations.find((l) => l.id === selectedDevice.latest_location?.id),
    [locations, selectedDevice.latest_location?.id],
  )

  function renderUnclusteredMarkers() {
    return (
      <>
        {latestLocation && (
          <AccuracyMarker
            key={latestLocation.id}
            id={latestLocation.id}
            location={latestLocation}
            color={color}
            showCone={true}
            onClick={() => handleLocationSelect(latestLocation)}
          />
        )}
        {selectedLocation && selectedLocation.id !== latestLocation?.id && (
          <PastLocationMarker
            key={selectedLocation.id}
            id={selectedLocation.id}
            location={selectedLocation}
            showAccuracy={true}
            color={color}
            onClick={() => handleLocationSelect(selectedLocation)}
          />
        )}
      </>
    )
  }

  return (
    <>
      <DirectionLines
        key={selectedDevice.id}
        id={selectedDevice.id}
        locations={locations}
        color={color}
      />

      {clusterLocations
        ? clusters.map((cluster) => {
            if (cluster.properties.cluster) {
              const [longitude, latitude] = cluster.geometry.coordinates
              const count = cluster.properties.point_count

              if (cluster.id) {
                return (
                  <ClusterMarker
                    key={cluster.id}
                    id={cluster.id}
                    longitude={longitude}
                    latitude={latitude}
                    count={count}
                    color={color}
                    onClick={() => {
                      if (typeof cluster.id === "number") {
                        const expansionZoom =
                          clusterIndex.getClusterExpansionZoom(cluster.id)
                        mapRef?.flyTo({
                          center: [longitude, latitude],
                          zoom: expansionZoom,
                          bearing: 0,
                          pitch: 0,
                          animate: mapAnimations,
                        })
                      }
                    }}
                  />
                )
              } else return
            }

            const location = cluster.properties as Location

            if (location.id === latestLocation?.id) {
              return (
                <AccuracyMarker
                  key={location.id}
                  id={location.id}
                  location={location}
                  color={color}
                  showCone={true}
                  onClick={() => handleLocationSelect(location)}
                />
              )
            } else {
              return (
                <PastLocationMarker
                  key={location.id}
                  id={location.id}
                  location={location}
                  showAccuracy={selectedLocation?.id === location.id}
                  color={color}
                  onClick={() => handleLocationSelect(location)}
                />
              )
            }
          })
        : renderUnclusteredMarkers()}
    </>
  )
}

export default memo(LocationHistoryMarkers, (prev, next) => {
  return (
    prev.clusters === next.clusters &&
    prev.selectedDevice.latest_location?.id ===
      next.selectedDevice.latest_location?.id &&
    prev.selectedLocation?.id === next.selectedLocation?.id
  )
})
