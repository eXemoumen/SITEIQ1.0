import { useState, useEffect, useRef } from 'react'
import { haversine } from '../hooksj/sunCalc.js'

/**
 * useGPS(onNewPoint)
 *
 * Tracks the user's geolocation in real time and accumulates a path
 * of GPS coordinates.  Calls `onNewPoint(point)` whenever a new point
 * is appended to the path (useful for persisting to storage).
 *
 * Returns { coords, pathPoints, formatDistance }
 *   coords:        { lat, lng, accuracy } | null
 *   pathPoints:    Array<{ lat, lng }>
 *   formatDistance: () => string  — human-readable total path length
 */
export function useGPS(onNewPoint) {
  const [coords, setCoords] = useState(null)
  const [pathPoints, setPathPoints] = useState([])
  const onNewPointRef = useRef(onNewPoint)

  // Keep callback ref stable
  useEffect(() => {
    onNewPointRef.current = onNewPoint
  }, [onNewPoint])

  useEffect(() => {
    if (!navigator.geolocation) {
      console.warn('[useGPS] Geolocation not supported')
      return
    }

    const options = {
      enableHighAccuracy: true,
      maximumAge: 5_000,
      timeout: 15_000,
    }

    const handleSuccess = (pos) => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords
      const point = { lat, lng }

      setCoords({ lat, lng, accuracy })
      setPathPoints((prev) => {
        // Only add point if moved more than 3 m from the last one
        if (prev.length > 0) {
          const last = prev[prev.length - 1]
          if (haversine(last, point) < 3) return prev
        }
        onNewPointRef.current?.(point)
        return [...prev, point]
      })
    }

    const handleError = (err) => {
      // 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT
      console.warn('[useGPS] error', err.code, err.message)
    }

    const watchId = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      options,
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  const formatDistance = () => {
    if (pathPoints.length < 2) return '0 m'
    let total = 0
    for (let i = 1; i < pathPoints.length; i++) {
      total += haversine(pathPoints[i - 1], pathPoints[i])
    }
    if (total < 1000) return `${Math.round(total)} m`
    return `${(total / 1000).toFixed(2)} km`
  }

  return { coords, pathPoints, formatDistance }
}
