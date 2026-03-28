import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { createProject } from '../utils/storage.js'
import {
  boundaryToGeoJSONPolygon,
  computeBoundaryMetrics,
  inferCoordsFromBoundary,
  parseCoordsText,
} from '../utils/geo.js'
import LangSwitcher from '../components/LangSwitcher.jsx'

export default function Setup({ onBack, onCreate }) {
  const { t, lang } = useLang()
  const { toast } = useToast()

  const [form, setForm] = useState({
    name: '',
    type: '',
    coords: '',
    climate: '',
    area: '',
    description: '',
  })
  const [detecting, setDetecting] = useState(false)
  const [boundaryPoints, setBoundaryPoints] = useState([])

  const miniMapRef = useRef(null)
  const leafletMapRef = useRef(null)
  const leafletMarkerRef = useRef(null)
  const leafletBoundaryRef = useRef(null)

  const coordsPoint = useMemo(() => parseCoordsText(form.coords), [form.coords])
  const boundaryMetrics = useMemo(
    () => computeBoundaryMetrics(boundaryPoints),
    [boundaryPoints],
  )
  const boundaryCopy = {
    help: t.boundaryHelp || 'Tap on the map to draw your site boundary.',
    points: t.boundaryPoints || 'Points',
    area: t.boundaryArea || 'Area',
    perimeter: t.boundaryPerimeter || 'Perimeter',
    undo: t.undoPoint || 'Undo Point',
    clear: t.clearBoundary || 'Clear Boundary',
  }

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  // Mini-map init.
  useEffect(() => {
    if (!miniMapRef.current || leafletMapRef.current) return
    const L = window.L
    if (!L) return

    const m = L.map(miniMapRef.current, {
      center: [28, 3],
      zoom: 4,
      zoomControl: false,
      attributionControl: false,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(m)

    const onMapClick = (event) => {
      const point = {
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      }
      setBoundaryPoints((prev) => [...prev, point])
    }

    m.on('click', onMapClick)
    leafletMapRef.current = m

    return () => {
      m.off('click', onMapClick)
      m.remove()
      leafletMapRef.current = null
      leafletMarkerRef.current = null
      leafletBoundaryRef.current = null
    }
  }, [])

  // Update center marker when manual coordinates change.
  useEffect(() => {
    const L = window.L
    if (!L || !leafletMapRef.current || !coordsPoint) return

    leafletMapRef.current.setView([coordsPoint.lat, coordsPoint.lng], 16)
    if (leafletMarkerRef.current) {
      leafletMapRef.current.removeLayer(leafletMarkerRef.current)
    }
    leafletMarkerRef.current = L.circleMarker([coordsPoint.lat, coordsPoint.lng], {
      radius: 14,
      color: '#2D5A3D',
      fillColor: '#2D5A3D',
      fillOpacity: 0.25,
      weight: 2,
    }).addTo(leafletMapRef.current)
  }, [coordsPoint])

  // Draw editable boundary and fit map to it.
  useEffect(() => {
    const L = window.L
    const map = leafletMapRef.current
    if (!L || !map) return

    if (leafletBoundaryRef.current) {
      map.removeLayer(leafletBoundaryRef.current)
      leafletBoundaryRef.current = null
    }

    if (boundaryPoints.length === 0) return

    const latLngs = boundaryPoints.map((p) => [p.lat, p.lng])
    const layers = []

    layers.push(
      ...latLngs.map((ll) =>
        L.circleMarker(ll, {
          radius: 5,
          color: '#2D5A3D',
          fillColor: '#2D5A3D',
          fillOpacity: 1,
          weight: 1.5,
        }),
      ),
    )

    if (boundaryPoints.length >= 3) {
      layers.push(
        L.polygon(latLngs, {
          color: '#2D5A3D',
          weight: 2,
          fillColor: '#2D5A3D',
          fillOpacity: 0.14,
          dashArray: '6 4',
        }),
      )
    } else {
      layers.push(
        L.polyline(latLngs, {
          color: '#2D5A3D',
          weight: 2,
          dashArray: '6 4',
        }),
      )
    }

    const group = L.layerGroup(layers).addTo(map)
    leafletBoundaryRef.current = group

    const bounds = L.latLngBounds(latLngs)
    map.fitBounds(bounds.pad(0.35), { animate: false })
  }, [boundaryPoints])

  // Detect GPS location.
  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast('Geolocation not supported', '')
      return
    }
    setDetecting(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`
        setField('coords', c)
        toast(t.toastLocationDetected, 'success')
        setDetecting(false)
      },
      () => setDetecting(false),
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }

  const undoPoint = () => {
    setBoundaryPoints((prev) => prev.slice(0, -1))
  }

  const clearBoundary = () => {
    setBoundaryPoints([])
  }

  // Submit.
  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast(t.nameRequired, '')
      return
    }

    const coords = form.coords.trim() || inferCoordsFromBoundary(boundaryPoints)
    const areaFromBoundary = boundaryMetrics
      ? String(Math.round(boundaryMetrics.areaM2))
      : ''

    const resolvedType = form.type || t.projectTypes[0]
    const resolvedClimate = form.climate || t.climates[0]
    const typeKey = Math.max(0, t.projectTypes.indexOf(resolvedType))
    const climateKey = Math.max(0, t.climates.indexOf(resolvedClimate))

    const project = createProject({
      ...form,
      language: lang,
      coords,
      area: form.area || areaFromBoundary,
      type: resolvedType,
      climate: resolvedClimate,
      typeKey,
      climateKey,
      siteBoundary: boundaryToGeoJSONPolygon(boundaryPoints),
      boundaryMetrics: boundaryMetrics
        ? {
            areaM2: Math.round(boundaryMetrics.areaM2),
            perimeterM: Math.round(boundaryMetrics.perimeterM),
          }
        : null,
    })
    onCreate(project.id)
  }

  return (
    <div className="setup-page">
      <header className="setup-header">
        <button className="back-btn" onClick={onBack}>←</button>
        <h1 className="setup-header-title">{t.setupTitle}</h1>
        <LangSwitcher mini />
      </header>

      <div className="setup-body">
        <div className="setup-form">

          {/* Name */}
          <div className="form-group">
            <label className="form-label">{t.projectName}</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder={t.projectNamePh}
            />
          </div>

          {/* Type + Climate */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t.projectType}</label>
              <select
                className="form-input"
                value={form.type}
                onChange={(e) => setField('type', e.target.value)}
              >
                {t.projectTypes.map((pt) => (
                  <option key={pt} value={pt}>{pt}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{t.climate}</label>
              <select
                className="form-input"
                value={form.climate}
                onChange={(e) => setField('climate', e.target.value)}
              >
                {t.climates.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Coordinates */}
          <div className="form-group">
            <label className="form-label">{t.locationCoords}</label>
            <div className="coords-row">
              <input
                className="form-input"
                value={form.coords}
                onChange={(e) => setField('coords', e.target.value)}
                placeholder={t.coordsPh}
              />
              <button
                className="coords-btn"
                onClick={detectLocation}
                disabled={detecting}
              >
                {detecting ? '⏳' : t.detectLocation}
              </button>
            </div>
          </div>

          {/* Area */}
          <div className="form-group">
            <label className="form-label">{t.area}</label>
            <input
              className="form-input"
              type="number"
              min="0"
              value={form.area}
              onChange={(e) => setField('area', e.target.value)}
              placeholder="2400"
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">{t.description}</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder={t.descPh}
            />
          </div>

          {/* Mini map */}
          <div
            ref={miniMapRef}
            style={{
              height: 220,
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--warm-grey)',
            }}
          />
          <div className="boundary-tools">
            <p className="boundary-help">{boundaryCopy.help}</p>
            <div className="boundary-stats">
              <span>{boundaryCopy.points}: {boundaryPoints.length}</span>
              <span>
                {boundaryCopy.area}: {boundaryMetrics ? `${Math.round(boundaryMetrics.areaM2)} m2` : '—'}
              </span>
              <span>
                {boundaryCopy.perimeter}: {boundaryMetrics ? `${Math.round(boundaryMetrics.perimeterM)} m` : '—'}
              </span>
            </div>
            <div className="boundary-actions">
              <button
                className="btn-secondary"
                onClick={undoPoint}
                disabled={boundaryPoints.length === 0}
                type="button"
              >
                {boundaryCopy.undo}
              </button>
              <button
                className="btn-secondary"
                onClick={clearBoundary}
                disabled={boundaryPoints.length === 0}
                type="button"
              >
                {boundaryCopy.clear}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button className="btn-secondary" onClick={onBack}>
              {t.cancel}
            </button>
            <button className="btn-primary" onClick={handleSubmit}>
              {t.createProject}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
