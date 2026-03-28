import { useState, useEffect, useRef } from 'react'
import { haversine } from '../hooksj/sunCalc.js'

/**
 * useGPS(config)
 *
 * Tracks the user's geolocation in real time and accumulates a path
 * of GPS coordinates. Calls `onNewPoint(point)` whenever a new point
 * is appended to the path (useful for persisting to storage).
 * Supports pause/resume and configurable sampling interval.
 *
 * Returns { coords, pathPoints, formatDistance }
 *   coords:        { lat, lng, accuracy } | null
 *   pathPoints:    Array<{ lat, lng }>
 *   formatDistance: () => string  — human-readable total path length
 */
export function useGPS(configOrCallback) {
  const config =
    typeof configOrCallback === 'function'
      ? { onNewPoint: configOrCallback }
      : configOrCallback || {}

  const {
    onNewPoint,
    isTracking = true,
    sampleEveryMs = 5000,
    initialPathPoints = [],
    resetKey = null,
  } = config

  const [coords, setCoords] = useState(null)
  const [pathPoints, setPathPoints] = useState(() =>
    Array.isArray(initialPathPoints) ? initialPathPoints : [],
  )
  const onNewPointRef = useRef(onNewPoint)
  const trackingRef = useRef(isTracking)
  const sampleEveryMsRef = useRef(sampleEveryMs)
  const resetKeyRef = useRef(resetKey)
  const lastRecordedAtRef = useRef(0)

  // Keep callback ref stable
  useEffect(() => {
    onNewPointRef.current = onNewPoint
  }, [onNewPoint])

  useEffect(() => {
    trackingRef.current = isTracking
    if (isTracking) {
      // Force immediate recording when resuming.
      lastRecordedAtRef.current = 0
    }
  }, [isTracking])

  useEffect(() => {
    sampleEveryMsRef.current = Number(sampleEveryMs) || 5000
  }, [sampleEveryMs])

  useEffect(() => {
    const next = Array.isArray(initialPathPoints) ? initialPathPoints : []
    if (resetKeyRef.current !== resetKey) {
      resetKeyRef.current = resetKey
      setPathPoints(next)
      lastRecordedAtRef.current = 0
      return
    }
    // Keep in sync when parent storage updates path for current visit.
    setPathPoints((prev) => (prev.length === next.length ? prev : next))
  }, [initialPathPoints, resetKey])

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
      const point = {
        lat,
        lng,
        accuracy,
        timestamp: new Date().toISOString(),
      }

      setCoords({ lat, lng, accuracy })

      if (!trackingRef.current) return

      setPathPoints((prev) => {
        // Only add point if moved more than 3 m from the last one
        if (prev.length > 0) {
          const last = prev[prev.length - 1]
          if (haversine(last, point) < 3) return prev
        }

        const now = Date.now()
        if (now - lastRecordedAtRef.current < sampleEveryMsRef.current) return prev
        lastRecordedAtRef.current = now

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
