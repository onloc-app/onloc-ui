import { Layer, Source, useMap } from "react-map-gl/maplibre"
import { useSettings } from "@/hooks/useSettings"
import type { Location } from "@/types/types"
import { memo, useEffect, useMemo } from "react"

interface DirectionLinesProps {
  id: bigint
  locations: Location[]
  color: string
}

const DASH_LENGTH = 3
const GAP_LENGTH = 4
const DASH_PERIOD = DASH_LENGTH + GAP_LENGTH
const DASH_STEP = 0.25

const DASH_SEQUENCE: number[][] = Array.from(
  { length: DASH_PERIOD / DASH_STEP },
  (_, i) => {
    const offset = i * DASH_STEP
    if (offset === 0) return [DASH_LENGTH, GAP_LENGTH]
    if (offset <= GAP_LENGTH) {
      return [0, offset, DASH_LENGTH, GAP_LENGTH - offset]
    }
    return [offset - GAP_LENGTH, GAP_LENGTH, DASH_PERIOD - offset, 0]
  },
)

function DirectionLines({ id, locations, color }: DirectionLinesProps) {
  const { current: mapRef } = useMap()
  const { mapAnimations } = useSettings()

  const { sourceId, segments } = useMemo(() => {
    if (locations.length < 2) return { sourceId: `path-${id}`, segments: [] }

    const segments: [number, number][][] = []
    let current: [number, number][] = [
      [locations[0].longitude, locations[0].latitude],
    ]
    let prevLongitude = locations[0].longitude

    for (let i = 1; i < locations.length; i++) {
      const longitude = locations[i].longitude
      const delta = longitude - prevLongitude

      if (Math.abs(delta) > 180) {
        segments.push(current)
        current = []
      }

      current.push([longitude, locations[i].latitude])
      prevLongitude = longitude
    }
    segments.push(current)

    return { sourceId: `path-${id}`, segments }
  }, [id, locations])

  useEffect(() => {
    const map = mapRef?.getMap()
    if (!map || !mapAnimations || segments.length === 0) return

    let frameId = 0
    let lastStep = -1

    const animate = (timestamp: number) => {
      const step = Math.floor((timestamp / 50) % DASH_SEQUENCE.length)
      if (step !== lastStep) {
        lastStep = step
        const dashArray = DASH_SEQUENCE[step]
        for (let index = 0; index < segments.length; index++) {
          const layerId = `${sourceId}-animated-${index}`
          if (map.getLayer(layerId)) {
            map.setPaintProperty(layerId, "line-dasharray", dashArray)
          }
        }
      }
      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [mapRef, mapAnimations, sourceId, segments.length])

  if (segments.length === 0) return null

  return (
    <>
      {segments.map((segment, index) => (
        <Source
          key={`${sourceId}-${index}`}
          id={`${sourceId}-${index}`}
          type="geojson"
          data={{
            type: "Feature",
            geometry: { type: "LineString", coordinates: segment },
            properties: {},
          }}
        >
          <Layer
            id={`${sourceId}-layer-${index}`}
            type="line"
            paint={{
              "line-color": color,
              "line-width": 3,
              "line-opacity": mapAnimations ? 0.35 : 0.85,
            }}
          />
          {mapAnimations && (
            <Layer
              id={`${sourceId}-animated-${index}`}
              type="line"
              paint={{
                "line-color": color,
                "line-width": 3,
                "line-dasharray": DASH_SEQUENCE[0],
                "line-opacity": 0.9,
              }}
            />
          )}
        </Source>
      ))}
    </>
  )
}

export default memo(DirectionLines, (prev, next) => {
  return (
    prev.id === next.id &&
    prev.locations === next.locations &&
    prev.color === next.color
  )
})
