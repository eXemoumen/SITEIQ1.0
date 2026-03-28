import { useState, useEffect } from 'react'
import { calcSun, degToCardinal, codeToEmoji } from '../utils/sunCalc.js'

export function useWeather(lat, lng) {
  const [weather, setWeather] = useState(null)
  const [sun, setSun] = useState(null)

  // Sun updates every minute — pure math, no API
  useEffect(() => {
    if (lat == null) return
    const update = () => setSun(calcSun(lat, new Date()))
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [lat])

  // Weather + elevation from Open-Meteo (free, no key)
  useEffect(() => {
    if (lat == null || lng == null) return
    let cancelled = false

    async function fetchData() {
      try {
        const [wRes, eRes] = await Promise.all([
          fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
            `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code` +
            `&timezone=auto`
          ),
          fetch(
            `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`
          ),
        ])
        if (!wRes.ok || !eRes.ok) return

        const [wData, eData] = await Promise.all([wRes.json(), eRes.json()])
        if (cancelled) return

        const c = wData.current
        const elevation = Math.round(eData.elevation?.[0] ?? 0)

        // Slope estimation: two points 100 m apart N-S
        let slope = '—'
        try {
          const d = 0.001
          const sRes = await fetch(
            `https://api.open-meteo.com/v1/elevation?latitude=${lat - d},${lat + d}&longitude=${lng},${lng}`
          )
          if (sRes.ok) {
            const sData = await sRes.json()
            const [south, north] = sData.elevation || [elevation, elevation]
            slope = (Math.atan(Math.abs(north - south) / (d * 111_000)) * (180 / Math.PI)).toFixed(1)
          }
        } catch { /* ignore slope error */ }

        if (!cancelled) {
          setWeather({
            temperature: Math.round(c.temperature_2m),
            humidity: Math.round(c.relative_humidity_2m),
            windSpeed: Math.round(c.wind_speed_10m),
            windCardinal: degToCardinal(c.wind_direction_10m),
            weatherEmoji: codeToEmoji(c.weather_code),
            elevation,
            slope,
          })
        }
      } catch (err) {
        // Network error: UI will show dashes — no crash
        console.warn('Weather fetch failed:', err.message)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [lat, lng])

  return { weather, sun }
}
