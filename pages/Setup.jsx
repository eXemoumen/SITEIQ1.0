import { useState, useEffect, useRef } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { createProject } from '../utils/storage.js'
import LangSwitcher from '../components/LangSwitcher.jsx'

export default function Setup({ onBack, onCreate }) {
  const { t } = useLang()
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

  const miniMapRef = useRef(null)
  const leafletMapRef = useRef(null)
  const leafletMarkerRef = useRef(null)

  const setField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  // ── Mini-map init ─────────────────────────────────────────────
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
    leafletMapRef.current = m

    return () => {
      m.remove()
      leafletMapRef.current = null
      leafletMarkerRef.current = null
    }
  }, [])

  // ── Update mini-map when coords change ────────────────────────
  useEffect(() => {
    const L = window.L
    if (!L || !leafletMapRef.current) return

    const parts = form.coords
      .split(',')
      .map((s) => parseFloat(s.trim()))

    if (
      parts.length === 2 &&
      !isNaN(parts[0]) &&
      !isNaN(parts[1]) &&
      Math.abs(parts[0]) <= 90 &&
      Math.abs(parts[1]) <= 180
    ) {
      leafletMapRef.current.setView([parts[0], parts[1]], 16)
      if (leafletMarkerRef.current) {
        leafletMapRef.current.removeLayer(leafletMarkerRef.current)
      }
      leafletMarkerRef.current = L.circleMarker([parts[0], parts[1]], {
        radius: 14,
        color: '#2D5A3D',
        fillColor: '#2D5A3D',
        fillOpacity: 0.25,
        weight: 2,
      }).addTo(leafletMapRef.current)
    }
  }, [form.coords])

  // ── Detect GPS location ───────────────────────────────────────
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
      { enableHighAccuracy: true, timeout: 12000 }
    )
  }

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast(t.nameRequired, '')
      return
    }
    const project = createProject({
      ...form,
      type: form.type || t.projectTypes[0],
      climate: form.climate || t.climates[0],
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
              height: 200,
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--warm-grey)',
            }}
          />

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
