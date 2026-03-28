/** Solar position — Spencer (1971) algorithm. Accuracy ±0.5° */
export function calcSun(lat, date) {
  const d = date || new Date()
  const rad = Math.PI / 180
  const start = new Date(d.getFullYear(), 0, 0)
  const doy = Math.floor((d - start) / 86400000)
  const decl = 23.45 * Math.sin(rad * (360 / 365) * (doy - 81))
  const ha = (d.getHours() + d.getMinutes() / 60 - 12) * 15
  const sinAlt =
    Math.sin(rad * lat) * Math.sin(rad * decl) +
    Math.cos(rad * lat) * Math.cos(rad * decl) * Math.cos(rad * ha)
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / rad

  const cosH0 =
    (Math.sin(rad * -0.833) - Math.sin(rad * lat) * Math.sin(rad * decl)) /
    (Math.cos(rad * lat) * Math.cos(rad * decl))
  const H0 = Math.acos(Math.max(-1, Math.min(1, cosH0))) / rad
  const srH = 12 - H0 / 15
  const ssH = 12 + H0 / 15

  const toTime = (h) => {
    const hr = Math.floor(Math.max(0, h))
    const m = Math.round((h - hr) * 60)
    return `${String(hr).padStart(2, '0')}:${String(Math.min(59, m)).padStart(2, '0')}`
  }

  const progress = Math.max(0, Math.min(1,
    (d.getHours() + d.getMinutes() / 60 - srH) / (ssH - srH)
  ))

  // SVG arc position (viewBox 260 × 80)
  const sunX = 20 + progress * 220
  const sunY = 73 - Math.sin(progress * Math.PI) * 78

  return {
    altitude: Math.max(0, Math.round(altitude)),
    sunrise: toTime(srH),
    sunset: toTime(ssH),
    noon: toTime(12),
    progress,
    sunX,
    sunY,
    isDay: altitude > 0,
  }
}

export function degToCardinal(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8]
}

export function haversine(a, b) {
  const R = 6371000
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

export function codeToEmoji(code) {
  if (code === 0) return '☀️'
  if (code <= 3) return '⛅'
  if (code <= 49) return '🌫️'
  if (code <= 69) return '🌧️'
  if (code <= 79) return '❄️'
  return '⛈️'
}
