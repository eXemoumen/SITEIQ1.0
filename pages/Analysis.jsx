import { useState, useEffect, useRef, useCallback } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useWeather } from '../hooks/useWeather.js'
import { useGPS } from '../hooks/useGPS.js'
import {
  getProject,
  updateProject,
  createVisit,
  setActiveVisit,
  addPathPoint,
  addNote,
  addPhoto,
} from '../utils/storage.js'
import MapView from '../components/MapView.jsx'
import SunArc from '../components/SunArc.jsx'
import NoteModal from '../components/NoteModal.jsx'
import PhotoMetaModal from '../components/PhotoMetaModal.jsx'
import VoiceNoteModal from '../components/VoiceNoteModal.jsx'
import Checklist from '../components/Checklist.jsx'
import LangSwitcher from '../components/LangSwitcher.jsx'

// ── sub-components defined outside main component ──────────────

function NoteCard({ note }) {
  const time = new Date(note.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
  const isPhoto = note.type?.includes('📸')
  const isIssue = note.type?.includes('⚠️')
  return (
    <div className={`note-card${isPhoto ? ' photo' : ''}${isIssue ? ' issue' : ''}`}>
      <div className="nc-meta">
        <span className="nc-tag">{note.type || '📝'}</span>
        <span className="nc-time">{time}</span>
      </div>
      <div className="nc-text">{note.text}</div>
      {note.audioUrl && (
        <audio
          className="nc-audio"
          controls
          preload="metadata"
          src={note.audioUrl}
        />
      )}
      {note.coords && (
        <div className="nc-loc">
          📍 {note.coords.lat?.toFixed(4)}°N, {note.coords.lng?.toFixed(4)}°E
          {note.coords.accuracy != null && ` ±${Math.round(note.coords.accuracy)}m`}
        </div>
      )}
    </div>
  )
}

function AnalysisCards({ t, weather, notes }) {
  const [open, setOpen] = useState({})
  const toggle = (k) => setOpen((prev) => ({ ...prev, [k]: !prev[k] }))

  const issueCount = notes.filter((n) => n.type?.includes('⚠️')).length
  const windVal = weather ? Math.min(100, weather.windSpeed * 4) : 55

  const cards = [
    {
      id: 'light',
      icon: '☀️',
      title: t.analysisLight,
      status: t.excellent,
      bars: [
        { label: t.barNorthLight, val: 85 },
        { label: t.barSummerShade, val: 72, type: 'medium' },
      ],
      tip: t.tipLight,
    },
    {
      id: 'wind',
      icon: '💨',
      title: t.analysisWind,
      status: (weather?.windSpeed ?? 0) > 15 ? t.excellent : t.medium,
      bars: [
        { label: t.barDomWind, val: windVal, type: 'medium' },
        { label: t.barCrossVent, val: 45, type: 'low' },
      ],
      tip: t.tipWind,
    },
    {
      id: 'green',
      icon: '🌿',
      title: t.analysisGreen,
      status: t.good,
      bars: [{ label: t.barTrees, val: 70 }],
      tip: t.tipGreen,
    },
    {
      id: 'noise',
      icon: '🔊',
      title: t.analysisNoise,
      status: issueCount > 0 ? t.needsAttention : t.good,
      bars: [{ label: t.barNoise, val: issueCount > 0 ? 72 : 38, type: issueCount > 0 ? 'low' : '' }],
      tip: t.tipNoise,
    },
  ]

  return (
    <div className="analysis-cards">
      {cards.map((card) => (
        <div key={card.id} className="ac">
          <div className="ac-head" onClick={() => toggle(card.id)}>
            <span className="ac-icon">{card.icon}</span>
            <span className="ac-title">{card.title}</span>
            <span
              className={`ac-status${
                card.status === t.needsAttention || card.status === t.medium
                  ? ' warn'
                  : ''
              }`}
            >
              {card.status}
            </span>
          </div>
          {open[card.id] && (
            <div className="ac-body">
              {card.bars.map((bar, i) => (
                <div key={i}>
                  <div className="ac-bar-label">{bar.label}</div>
                  <div className="ac-track">
                    <div
                      className={`ac-fill${bar.type ? ` ${bar.type}` : ''}`}
                      style={{ width: `${bar.val}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="ac-tip">{card.tip}</div>
            </div>
          )}
        </div>
      ))}
      <div className="ac-total">
        <span>{t.overallScore}</span>
        <strong>73/100</strong>
      </div>
    </div>
  )
}

// ── Main page component ────────────────────────────────────────

const TABS = ['data', 'notes', 'checklist']

function formatVisitDuration(startAt, endAt) {
  if (!startAt) return '0m'
  const startMs = new Date(startAt).getTime()
  const endMs = endAt ? new Date(endAt).getTime() : Date.now()
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) return '0m'

  const minutes = Math.max(0, Math.round((endMs - startMs) / 60000))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`
}

export default function Analysis({ projectId, onBack, onReport }) {
  const { t, lang } = useLang()
  const { toast } = useToast()

  // ── All state / hooks at the top — no exceptions ──────────────
  const [project, setProject] = useState(null)
  const [activeTab, setActiveTab] = useState('data')
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState('')
  const [photoMeta, setPhotoMeta] = useState({
    label: '',
    bearing: '',
    elevation: '',
  })
  const [deviceBearing, setDeviceBearing] = useState(null)
  const [isTracking, setIsTracking] = useState(true)
  const [sampleEverySec, setSampleEverySec] = useState(5)
  const [time, setTime] = useState(
    () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  )
  const cameraRef = useRef(null)

  // Derive lat/lng from project (null-safe)
  const lat = (() => {
    if (!project?.coords) return null
    const v = parseFloat(project.coords.split(',')[0])
    return isNaN(v) ? null : v
  })()
  const lng = (() => {
    if (!project?.coords) return null
    const v = parseFloat(project.coords.split(',')[1])
    return isNaN(v) ? null : v
  })()

  const { weather, sun } = useWeather(lat, lng)

  // Stable callback for GPS hook
  const handleNewPathPoint = useCallback(
    (pt) => {
      if (!projectId) return
      addPathPoint(projectId, project?.activeVisitId || null, pt)
    },
    [projectId, project?.activeVisitId]
  )

  const { coords, pathPoints, formatDistance } = useGPS({
    onNewPoint: handleNewPathPoint,
    isTracking,
    sampleEveryMs: sampleEverySec * 1000,
    initialPathPoints: project?.pathPoints || [],
    resetKey: project?.activeVisitId || null,
  })

  // Load project
  useEffect(() => {
    if (projectId) setProject(getProject(projectId))
  }, [projectId])

  // Clock
  useEffect(() => {
    const id = setInterval(
      () =>
        setTime(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        ),
      10_000
    )
    return () => clearInterval(id)
  }, [])

  // Best-effort device heading capture for photo metadata defaults.
  useEffect(() => {
    const readHeading = (event) => {
      let heading = null
      if (typeof event?.webkitCompassHeading === 'number') {
        heading = event.webkitCompassHeading
      } else if (typeof event?.alpha === 'number') {
        heading = 360 - event.alpha
      }
      if (heading == null || Number.isNaN(Number(heading))) return
      const normalized = Math.round(((Number(heading) % 360) + 360) % 360)
      setDeviceBearing(normalized)
    }

    window.addEventListener('deviceorientationabsolute', readHeading, true)
    window.addEventListener('deviceorientation', readHeading, true)
    return () => {
      window.removeEventListener('deviceorientationabsolute', readHeading, true)
      window.removeEventListener('deviceorientation', readHeading, true)
    }
  }, [])

  // ── Helpers ────────────────────────────────────────────────────
  const refresh = () => setProject(getProject(projectId))

  const handleSaveNote = ({ type, text, coords: noteCoords }) => {
    if (!text.trim()) { toast(t.toastNoteEmpty, ''); return }
    addNote(projectId, { type, text, coords: noteCoords })
    refresh()
    setShowNoteModal(false)
    toast(t.toastNoteSaved, 'success')
    setActiveTab('notes')
  }

  const handleSaveVoiceNote = ({ text, audioUrl, durationSec, coords: noteCoords }) => {
    addNote(projectId, {
      type: '🎙️',
      text: text || `[VOICE] ${durationSec ? `${Math.round(durationSec)}s` : ''}`.trim(),
      coords: noteCoords,
      audioUrl,
      durationSec,
    })
    setShowVoiceModal(false)
    refresh()
    toast(t.toastNoteSaved, 'success')
    setActiveTab('notes')
  }

  const handleCamera = () => cameraRef.current?.click()

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const elevationDefault =
        weather?.elevation == null || weather.elevation === '—'
          ? ''
          : String(weather.elevation)
      setPhotoMeta({
        label: '',
        bearing: deviceBearing == null ? '' : String(deviceBearing),
        elevation: elevationDefault,
      })
      setPendingPhotoDataUrl(String(ev.target.result || ''))
    }
    reader.readAsDataURL(file)
    // reset so same file can be picked again
    e.target.value = ''
  }

  const closePhotoMetaModal = () => {
    setPendingPhotoDataUrl('')
    setPhotoMeta({ label: '', bearing: '', elevation: '' })
  }

  const handleSavePhoto = () => {
    if (!pendingPhotoDataUrl) return

    const parseNumberOrNull = (value) => {
      if (value == null || String(value).trim() === '') return null
      const num = Number(value)
      return Number.isNaN(num) ? null : num
    }

    const bearing = parseNumberOrNull(photoMeta.bearing)
    const elevation = parseNumberOrNull(photoMeta.elevation)

    if (photoMeta.bearing.trim() && bearing == null) {
      toast('Invalid bearing value', '')
      return
    }
    if (photoMeta.elevation.trim() && elevation == null) {
      toast('Invalid elevation value', '')
      return
    }

    addPhoto(
      projectId,
      {
        dataUrl: pendingPhotoDataUrl,
        coords,
        label: photoMeta.label.trim(),
        bearing,
        elevation,
      },
      project?.activeVisitId || null,
    )
    closePhotoMetaModal()
    refresh()
    toast(t.toastPhotoSaved, 'success')
    setActiveTab('notes')
  }

  const handleChecklistDoneChange = (done) => {
    updateProject(projectId, { checklistDone: done || {} })
    refresh()
  }

  const handleChecklistItemsChange = (checklistItems) => {
    const nextItems = Array.isArray(checklistItems) ? checklistItems : []
    const nextDone = Object.fromEntries(
      Object.entries(project?.checklistDone || {}).filter(([itemId]) =>
        nextItems.some((item) => item.id === itemId),
      ),
    )
    updateProject(projectId, {
      checklistItems: nextItems,
      checklistDone: nextDone,
    })
    refresh()
  }

  // ── Loading guard (after all hooks) ───────────────────────────
  if (!project) {
    return <div className="page-loading">{t.loading}</div>
  }

  const notes = project.notes || []
  const stats = project.stats || {}
  const coverage = Math.min(100, ((stats.photos || 0) + (stats.notes || 0)) * 7)
  const tabLabels = [t.envData, t.notes, t.checklist]
  const gpsCopy = {
    tracking: t.trackingLabel || 'Tracking',
    paused: t.pausedLabel || 'Paused',
    pause: t.pauseTracking || 'Pause',
    resume: t.resumeTracking || 'Resume',
    interval: t.intervalLabel || 'Interval',
  }
  const visitCopy = {
    title: t.visitSessions || 'Visit Sessions',
    visit: t.visitLabel || 'Visit',
    newVisit: t.newVisit || '+ New Visit',
    started: t.startedAt || 'Started',
    duration: t.durationLabel || 'Duration',
    captures: t.capturesLabel || 'Captures',
    switched: t.visitSwitched || 'Visit switched',
    created: t.visitCreated || 'New visit created',
  }
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB'
  const visits = project.visits || []
  const activeVisit =
    visits.find((visit) => visit.id === project.activeVisitId) || visits[visits.length - 1] || null

  const handleSwitchVisit = (visitId) => {
    if (!visitId || visitId === project.activeVisitId) return
    const updated = setActiveVisit(projectId, visitId)
    if (!updated) return
    setProject(updated)
    setIsTracking(false)
    toast(visitCopy.switched, 'success')
  }

  const handleCreateVisit = () => {
    const nextIndex = visits.length + 1
    const updated = createVisit(projectId, {
      name: `${visitCopy.visit} ${nextIndex}`,
      startAt: new Date().toISOString(),
    })
    if (!updated) return
    setProject(updated)
    setIsTracking(true)
    toast(visitCopy.created, 'success')
  }

  return (
    <div className="analysis-page">

      {/* ── Nav ── */}
      <nav className="app-nav">
        <button className="back-btn" onClick={onBack}>←</button>
        <div className="nav-project-info">
          <div className="nav-project-name">{project.name}</div>
          <div className="nav-project-meta">
            {project.type}{project.type && project.climate ? ' · ' : ''}{project.climate}
          </div>
        </div>
        <div className="nav-right">
          <LangSwitcher mini />
          <button className="nav-report-btn" onClick={onReport}>
            📄 {t.report}
          </button>
        </div>
      </nav>

      <div className="app-layout">

        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <div className="sidebar-tabs">
            {TABS.map((tab, i) => (
              <button
                key={tab}
                className={`tab-btn${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tabLabels[i]}
              </button>
            ))}
          </div>

          {/* DATA tab */}
          {activeTab === 'data' && (
            <div className="tab-panel">
              <div className="data-section">
                <div className="visit-session-card">
                  <div className="visit-session-head">
                    <div className="visit-session-title">{visitCopy.title}</div>
                    <button
                      type="button"
                      className="visit-new-btn"
                      onClick={handleCreateVisit}
                    >
                      {visitCopy.newVisit}
                    </button>
                  </div>
                  <select
                    className="visit-select"
                    value={project.activeVisitId || ''}
                    onChange={(e) => handleSwitchVisit(e.target.value)}
                  >
                    {visits.map((visit, index) => {
                      const visitDate = new Date(visit.startAt)
                      const dateLabel = Number.isNaN(visitDate.getTime())
                        ? ''
                        : visitDate.toLocaleDateString(locale)
                      const visitName = visit.name || `${visitCopy.visit} ${index + 1}`
                      const optionLabel = dateLabel ? `${visitName} · ${dateLabel}` : visitName
                      return (
                        <option key={visit.id} value={visit.id}>
                          {optionLabel}
                        </option>
                      )
                    })}
                  </select>
                  {activeVisit && (
                    <div className="visit-meta">
                      <span>
                        {visitCopy.started}:{' '}
                        <strong>{new Date(activeVisit.startAt).toLocaleString(locale)}</strong>
                      </span>
                      <span>
                        {visitCopy.duration}:{' '}
                        <strong>{formatVisitDuration(activeVisit.startAt, activeVisit.endAt)}</strong>
                      </span>
                      <span>
                        {visitCopy.captures}:{' '}
                        <strong>{(activeVisit.stats?.notes || 0) + (activeVisit.stats?.photos || 0)}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="data-section">
                <div className="data-grid">
                  <div className="data-card accent">
                    <div className="dc-icon">☀️</div>
                    <div className="dc-val">{sun ? `${sun.altitude}°` : '—'}</div>
                    <div className="dc-label">{t.sunHeight}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">{weather?.weatherEmoji ?? '🌡️'}</div>
                    <div className="dc-val">{weather ? `${weather.temperature}°` : '—'}</div>
                    <div className="dc-label">{t.temperature}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">💨</div>
                    <div className="dc-val">{weather ? weather.windSpeed : '—'}</div>
                    <div className="dc-label">{t.windSpeed}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">💧</div>
                    <div className="dc-val">{weather ? `${weather.humidity}%` : '—'}</div>
                    <div className="dc-label">{t.humidity}</div>
                  </div>
                </div>
                <SunArc sun={sun} t={t} />
              </div>

              <div className="data-section">
                <div className="data-grid">
                  <div className="data-card">
                    <div className="dc-icon">🧭</div>
                    <div className="dc-val">{weather?.windCardinal ?? '—'}</div>
                    <div className="dc-label">{t.windDir}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">📐</div>
                    <div className="dc-val">{weather ? `${weather.slope}°` : '—'}</div>
                    <div className="dc-label">{t.slope}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">⛰️</div>
                    <div className="dc-val">{weather ? `${weather.elevation}m` : '—'}</div>
                    <div className="dc-label">{t.elevation}</div>
                  </div>
                  <div className="data-card">
                    <div className="dc-icon">📏</div>
                    <div className="dc-val">
                      {project.area ? Number(project.area).toLocaleString() : '—'}
                    </div>
                    <div className="dc-label">{t.siteArea}</div>
                  </div>
                </div>
              </div>

              <div className="data-section">
                <div className="coverage-wrap">
                  <div className="coverage-header">
                    <span>{t.coverage}</span>
                    <span className="coverage-pct">{coverage}%</span>
                  </div>
                  <div className="coverage-track">
                    <div className="coverage-fill" style={{ width: `${coverage}%` }} />
                  </div>
                </div>
                <div className="stats-row">
                  <span>📸 <strong>{stats.photos ?? 0}</strong> {t.photos}</span>
                  <span>📝 <strong>{stats.notes ?? 0}</strong> {t.notesCount}</span>
                  <span>⚠️ <strong>{stats.issues ?? 0}</strong> {t.issues}</span>
                </div>
              </div>
            </div>
          )}

          {/* NOTES tab */}
          {activeTab === 'notes' && (
            <div className="tab-panel">
              <button className="add-note-fab" onClick={() => setShowNoteModal(true)}>
                {t.addNote}
              </button>
              <div className="notes-list">
                {notes.length === 0 ? (
                  <p className="notes-empty">{t.addNote}</p>
                ) : (
                  notes.map((n) => <NoteCard key={n.id} note={n} />)
                )}
              </div>
            </div>
          )}

          {/* CHECKLIST tab */}
          {activeTab === 'checklist' && (
            <div className="tab-panel">
              <Checklist
                items={project.checklistItems || []}
                done={project.checklistDone || {}}
                onChange={handleChecklistDoneChange}
                onItemsChange={handleChecklistItemsChange}
              />
            </div>
          )}
        </aside>

        {/* ── Map ── */}
        <div className="map-container">
          <MapView
            lat={lat}
            lng={lng}
            siteBoundary={project.siteBoundary}
            pathPoints={pathPoints}
            notes={notes}
            userCoords={coords}
          />

          {/* Live bar */}
          <div className="live-bar">
            <div className="live-dot-row">
              <span className="live-dot" />
              <span>{t.liveTracking}</span>
            </div>
            <div className="lb-row">
              <span>{gpsCopy.tracking}</span>
              <button
                type="button"
                className={`lb-toggle${isTracking ? ' active' : ''}`}
                onClick={() => setIsTracking((prev) => !prev)}
              >
                {isTracking ? gpsCopy.pause : gpsCopy.resume}
              </button>
            </div>
            <div className="lb-row">
              <span>{gpsCopy.interval}</span>
              <select
                className="lb-select"
                value={sampleEverySec}
                onChange={(e) => setSampleEverySec(Number(e.target.value))}
                disabled={!isTracking}
              >
                <option value={5}>5s</option>
                <option value={10}>10s</option>
                <option value={30}>30s</option>
              </select>
            </div>
            <div className="lb-row">
              <span>{t.coordinates}</span>
              <strong>
                {coords ? `${coords.lat.toFixed(4)}°N` : '—'}
              </strong>
            </div>
            <div className="lb-row">
              <span>Time</span>
              <strong>{time}</strong>
            </div>
            <div className="lb-row">
              <span>{t.path}</span>
              <strong>{formatDistance()}</strong>
            </div>
            {!isTracking && <div className="lb-paused">{gpsCopy.paused}</div>}
          </div>

          {/* Capture bar */}
          <div className="capture-bar">
            <div className="cap-item">
              <button
                className="cap-side-btn"
                onClick={() => setShowVoiceModal(true)}
                title={t.audio}
              >
                🎙️
              </button>
              <span className="cap-label-sm">{t.audio}</span>
            </div>
            <div className="cap-item">
              <button className="cap-main-btn" onClick={handleCamera}>📸</button>
              <span className="cap-label">{t.capture}</span>
            </div>
            <div className="cap-item">
              <button
                className="cap-side-btn"
                onClick={() => setShowNoteModal(true)}
                title={t.notes}
              >
                📝
              </button>
              <span className="cap-label-sm">{t.notes}</span>
            </div>
          </div>

          {/* Hidden camera file input */}
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        {/* ── Right panel ── */}
        <aside className="right-panel">
          <div className="rp-header">
            <div className="rp-title">{t.envAnalysis}</div>
            <div className="rp-sub">{t.autoAnalysis}</div>
          </div>
          <AnalysisCards t={t} weather={weather} notes={notes} />
        </aside>

      </div>

      {/* Note modal */}
      {showNoteModal && (
        <NoteModal
          coords={coords}
          onSave={handleSaveNote}
          onClose={() => setShowNoteModal(false)}
        />
      )}

      {showVoiceModal && (
        <VoiceNoteModal
          coords={coords}
          onSave={handleSaveVoiceNote}
          onClose={() => setShowVoiceModal(false)}
          onError={(msg) => toast(msg, '')}
        />
      )}

      {/* Photo metadata modal */}
      {pendingPhotoDataUrl && (
        <PhotoMetaModal
          imageSrc={pendingPhotoDataUrl}
          label={photoMeta.label}
          bearing={photoMeta.bearing}
          elevation={photoMeta.elevation}
          onLabelChange={(value) =>
            setPhotoMeta((prev) => ({ ...prev, label: value }))
          }
          onBearingChange={(value) =>
            setPhotoMeta((prev) => ({ ...prev, bearing: value }))
          }
          onElevationChange={(value) =>
            setPhotoMeta((prev) => ({ ...prev, elevation: value }))
          }
          onSave={handleSavePhoto}
          onCancel={closePhotoMetaModal}
        />
      )}
    </div>
  )
}
