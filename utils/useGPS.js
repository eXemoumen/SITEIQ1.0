import { useState, useEffect, useRef, useCallback } from 'react'
import { haversine } from '../utils/sunCalc.js'

export function useGPS(onNewPoint) {
  const [coords, setCoords] = useState(null)
  const [pathPoints, setPathPoints] = useState([])
  const [pathLength, setPathLength] = useState(0)
  const watchIdRef = useRef(null)
  const lastPointRef = useRef(null)
  // Keep a stable ref to the callback so we don't restart the watcher
  const onNewPointRef = useRef(onNewPoint)
  useEffect(() => { onNewPointRef.current = onNewPoint }, [onNewPoint])

  useEffect(() => {
    if (!navigator.geolocation) return

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const pt = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }
        setCoords(pt)

        // Only record a new path point when moved > 3 m
        if (!lastPointRef.current || haversine(lastPointRef.current, pt) > 3) {
          lastPointRef.current = pt
          setPathPoints((prev) => {
            const next = [...prev, pt]
            // Compute cumulative distance
            const dist = next.reduce(
              (sum, p, i) => (i === 0 ? 0 : sum + haversine(next[i - 1], p)),
              0
            )
            setPathLength(dist)
            return next
          })
          onNewPointRef.current?.(pt)
        }
      },
      (err) => console.warn('GPS error:', err.message),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    )

    return () => {
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, []) // runs once only

  const formatDistance = useCallback(() => {
    if (pathLength >= 1000) return `${(pathLength / 1000).toFixed(2)} km`
    return `${Math.round(pathLength)} m`
  }, [pathLength])

  return { coords, pathPoints, formatDistance }
}
