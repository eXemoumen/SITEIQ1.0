import { useState, useEffect, useRef } from 'react'
import { calcSun, degToCardinal, codeToEmoji } from '../hooksj/sunCalc.js'

/**
 * useWeather(lat, lng)
 * Fetches current weather from the Open-Meteo API (no API key required)
 * and computes real-time solar position.
 *
 * Returns { weather, sun }
 *   weather: { temperature, windSpeed, windDirection, windCardinal,
 *              humidity, weatherCode, weatherEmoji, elevation, slope }
 *   sun:     { altitude, sunrise, sunset, noon, progress, sunX, sunY, isDay }
 */
export function useWeather(lat, lng) {
  const [weather, setWeather] = useState(null)
  const [sun, setSun] = useState(null)
  const latRef = useRef(lat)
  const lngRef = useRef(lng)

  // Keep refs current so the interval always uses the latest coords
  useEffect(() => {
    latRef.current = lat
    lngRef.current = lng
  }, [lat, lng])

  // Solar position — update every minute
  useEffect(() => {
    const update = () => {
      if (latRef.current == null) return
      setSun(calcSun(latRef.current, new Date()))
    }
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [])

  // Re-compute sun immediately when lat changes
  useEffect(() => {
    if (lat == null) return
    setSun(calcSun(lat, new Date()))
  }, [lat])

  // Weather — fetch once when coords become available, then every 10 min
  useEffect(() => {
    if (lat == null || lng == null) return

    let cancelled = false

    const fetchWeather = async () => {
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat}&longitude=${lng}` +
          `&current_weather=true` +
          `&hourly=relativehumidity_2m` +
          `&elevation=true` +
          `&timezone=auto`

        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (cancelled) return

        const cw = data.current_weather || {}
        const hourly = data.hourly || {}
        // Pick humidity value closest to current hour
        const now = new Date()
        const hourIndex = now.getHours()
        const humidity = hourly.relativehumidity_2m?.[hourIndex] ?? null

        setWeather({
          temperature: Math.round(cw.temperature ?? 0),
          windSpeed: Math.round(cw.windspeed ?? 0),
          windDirection: Math.round(cw.winddirection ?? 0),
          windCardinal: degToCardinal(cw.winddirection ?? 0),
          humidity: humidity !== null ? Math.round(humidity) : '—',
          weatherCode: cw.weathercode ?? 0,
          weatherEmoji: codeToEmoji(cw.weathercode ?? 0),
          elevation: Math.round(data.elevation ?? 0),
          // slope is terrain-derived; we default to 0 without a DEM
          slope: 0,
        })
      } catch (err) {
        // Silently fail — UI shows '—' for missing data
        console.warn('[useWeather] fetch failed:', err.message)
      }
    }

    fetchWeather()
    const id = setInterval(fetchWeather, 10 * 60_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [lat, lng])

  return { weather, sun }
}
