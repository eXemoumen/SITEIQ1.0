import { useEffect, useRef } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { boundaryFromGeoJSONPolygon } from '../utils/geo.js'

const TILES = {
  base: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite:
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  topo: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
}

export default function MapView({
  lat,
  lng,
  siteBoundary,
  pathPoints = [],
  notes = [],
  userCoords,
}) {
  const { t } = useLang()
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const tileRef = useRef(null)
  const userMarkerRef = useRef(null)
  const pathRef = useRef(null)
  const boundaryRef = useRef(null)
  const addedNoteIdsRef = useRef(new Set())
  const activeLayerRef = useRef('base')

  // Init map once.
  useEffect(() => {
    if (!containerRef.current) return
    if (mapRef.current) return

    const L = window.L
    if (!L) {
      console.error('Leaflet not loaded')
      return
    }

    const centerLat = lat ?? 36.37
    const centerLng = lng ?? 6.61

    const m = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: 17,
      zoomControl: false,
    })

    L.control.zoom({ position: 'bottomleft' }).addTo(m)
    tileRef.current = L.tileLayer(TILES.base, {
      maxZoom: 20,
      attribution: '© OSM',
    }).addTo(m)

    mapRef.current = m

    return () => {
      m.remove()
      mapRef.current = null
      tileRef.current = null
      userMarkerRef.current = null
      pathRef.current = null
      boundaryRef.current = null
      addedNoteIdsRef.current = new Set()
    }
  }, [])

  // Draw persisted site boundary, fallback to a small square around center.
  useEffect(() => {
    const L = window.L
    const map = mapRef.current
    if (!L || !map) return

    if (boundaryRef.current) {
      map.removeLayer(boundaryRef.current)
      boundaryRef.current = null
    }

    const points = boundaryFromGeoJSONPolygon(siteBoundary)
    if (points.length >= 3) {
      const latLngs = points.map((p) => [p.lat, p.lng])
      boundaryRef.current = L.polygon(latLngs, {
        color: '#2D5A3D',
        weight: 2,
        fillColor: '#2D5A3D',
        fillOpacity: 0.07,
        dashArray: '6 4',
      }).addTo(map)

      map.fitBounds(boundaryRef.current.getBounds().pad(0.2), { animate: false })
      return
    }

    if (lat != null && lng != null) {
      const d = 0.0007
      boundaryRef.current = L.polygon(
        [
          [lat + d, lng - d],
          [lat + d, lng + d],
          [lat - d, lng + d],
          [lat - d, lng - d],
        ],
        {
          color: '#2D5A3D',
          weight: 2,
          fillColor: '#2D5A3D',
          fillOpacity: 0.07,
          dashArray: '6 4',
        },
      ).addTo(map)
    }
  }, [siteBoundary, lat, lng])

  // Update user position marker.
  useEffect(() => {
    const L = window.L
    if (!L || !mapRef.current || !userCoords) return

    const { lat: userLat, lng: userLng } = userCoords
    const icon = L.divIcon({
      className: '',
      html: '<div style="width:14px;height:14px;border-radius:50%;background:#2D5A3D;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    })

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLat, userLng])
    } else {
      userMarkerRef.current = L.marker([userLat, userLng], { icon }).addTo(mapRef.current)
    }
  }, [userCoords])

  // Draw / extend path polyline.
  useEffect(() => {
    const L = window.L
    if (!L || !mapRef.current || pathPoints.length < 2) return

    const latLngs = pathPoints.map((p) => [p.lat, p.lng])
    if (pathRef.current) {
      pathRef.current.setLatLngs(latLngs)
    } else {
      pathRef.current = L.polyline(latLngs, {
        color: '#2D5A3D',
        weight: 2.5,
        opacity: 0.65,
        dashArray: '8 4',
      }).addTo(mapRef.current)
    }
  }, [pathPoints])

  // Add note markers once each.
  useEffect(() => {
    const L = window.L
    if (!L || !mapRef.current || notes.length === 0) return

    notes.forEach((n) => {
      if (!n.coords || addedNoteIdsRef.current.has(n.id)) return
      addedNoteIdsRef.current.add(n.id)

      const color = n.type?.includes('⚠️')
        ? '#C0392B'
        : n.type?.includes('📸')
          ? '#B8962E'
          : '#2D5A3D'

      const icon = L.divIcon({
        className: '',
        html: `<div style="width:10px;height:10px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25)"></div>`,
        iconSize: [10, 10],
        iconAnchor: [5, 5],
      })

      L.marker([n.coords.lat, n.coords.lng], { icon })
        .addTo(mapRef.current)
        .bindPopup(`<b>${n.type || '📝'}</b><br>${n.text}`)
    })
  }, [notes])

  // Layer switcher.
  const switchLayer = (type) => {
    const L = window.L
    if (!L || !mapRef.current) return
    if (type === activeLayerRef.current) return

    if (tileRef.current) mapRef.current.removeLayer(tileRef.current)
    tileRef.current = L.tileLayer(TILES[type] || TILES.base, {
      maxZoom: 20,
      attribution: '© OSM',
    }).addTo(mapRef.current)
    activeLayerRef.current = type
  }

  return (
    <div className="map-wrap">
      <div ref={containerRef} id="map" />

      <div className="layer-pills">
        <button className="lp active" onClick={() => switchLayer('base')}>
          🗺️ {t.mapLayer}
        </button>
        <button className="lp" onClick={() => switchLayer('satellite')}>
          🛰️ {t.satellite}
        </button>
        <button className="lp" onClick={() => switchLayer('topo')}>
          ⛰️ {t.topo}
        </button>
      </div>
    </div>
  )
}
