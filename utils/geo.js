const EARTH_RADIUS_M = 6371008.8
const DEG_TO_RAD = Math.PI / 180

function normalizePoint(point) {
  const lat = Number(point?.lat)
  const lng = Number(point?.lng)
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null
  return { lat, lng }
}

export function parseCoordsText(value = '') {
  if (typeof value !== 'string') return null
  const parts = value.split(',').map((part) => Number.parseFloat(part.trim()))
  if (parts.length !== 2) return null
  const [lat, lng] = parts
  if (
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null
  }
  return { lat, lng }
}

export function inferCoordsFromBoundary(points) {
  const pts = (Array.isArray(points) ? points : [])
    .map(normalizePoint)
    .filter(Boolean)
  if (!pts.length) return ''
  const sum = pts.reduce(
    (acc, pt) => ({ lat: acc.lat + pt.lat, lng: acc.lng + pt.lng }),
    { lat: 0, lng: 0 },
  )
  return `${(sum.lat / pts.length).toFixed(6)}, ${(sum.lng / pts.length).toFixed(6)}`
}

export function distanceMeters(a, b) {
  const p1 = normalizePoint(a)
  const p2 = normalizePoint(b)
  if (!p1 || !p2) return 0

  const dLat = (p2.lat - p1.lat) * DEG_TO_RAD
  const dLng = (p2.lng - p1.lng) * DEG_TO_RAD
  const s1 = Math.sin(dLat / 2)
  const s2 = Math.sin(dLng / 2)
  const h =
    s1 * s1 +
    Math.cos(p1.lat * DEG_TO_RAD) * Math.cos(p2.lat * DEG_TO_RAD) * s2 * s2
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export function polygonPerimeterMeters(points) {
  const pts = (Array.isArray(points) ? points : [])
    .map(normalizePoint)
    .filter(Boolean)
  if (pts.length < 2) return 0

  let perimeter = 0
  for (let i = 0; i < pts.length; i += 1) {
    const next = i === pts.length - 1 ? 0 : i + 1
    perimeter += distanceMeters(pts[i], pts[next])
  }
  return perimeter
}

export function polygonAreaMeters(points) {
  const pts = (Array.isArray(points) ? points : [])
    .map(normalizePoint)
    .filter(Boolean)
  if (pts.length < 3) return 0

  const lat0 =
    (pts.reduce((acc, pt) => acc + pt.lat, 0) / pts.length) * DEG_TO_RAD

  // Equirectangular projection around polygon center is accurate enough
  // for neighborhood-scale site boundaries.
  const projected = pts.map((pt) => ({
    x: EARTH_RADIUS_M * pt.lng * DEG_TO_RAD * Math.cos(lat0),
    y: EARTH_RADIUS_M * pt.lat * DEG_TO_RAD,
  }))

  let area = 0
  for (let i = 0; i < projected.length; i += 1) {
    const next = i === projected.length - 1 ? 0 : i + 1
    area +=
      projected[i].x * projected[next].y -
      projected[next].x * projected[i].y
  }

  return Math.abs(area) / 2
}

export function boundaryMetrics(points) {
  return {
    areaM2: polygonAreaMeters(points),
    perimeterM: polygonPerimeterMeters(points),
  }
}

export const computeBoundaryMetrics = boundaryMetrics

export function boundaryToGeoJSONPolygon(points) {
  const pts = (Array.isArray(points) ? points : [])
    .map(normalizePoint)
    .filter(Boolean)
  if (pts.length < 3) return null

  const ring = pts.map((pt) => [pt.lng, pt.lat])
  const first = ring[0]
  const last = ring[ring.length - 1]
  if (first[0] !== last[0] || first[1] !== last[1]) {
    ring.push([...first])
  }

  return {
    type: 'Polygon',
    coordinates: [ring],
  }
}

export function boundaryFromGeoJSONPolygon(boundary) {
  if (!boundary) return []

  // Legacy shape: [{ lat, lng }, ...]
  if (Array.isArray(boundary)) {
    return boundary.map(normalizePoint).filter(Boolean)
  }

  const polygon =
    boundary.type === 'Feature' ? boundary.geometry : boundary
  const ring = polygon?.type === 'Polygon' ? polygon.coordinates?.[0] : null
  if (!Array.isArray(ring)) return []

  const points = ring
    .map((coord) => ({
      lng: Number(coord?.[0]),
      lat: Number(coord?.[1]),
    }))
    .filter((pt) => !Number.isNaN(pt.lat) && !Number.isNaN(pt.lng))

  // Remove duplicated closing coordinate for editing convenience.
  if (points.length >= 2) {
    const first = points[0]
    const last = points[points.length - 1]
    if (first.lat === last.lat && first.lng === last.lng) {
      return points.slice(0, -1)
    }
  }

  return points
}
