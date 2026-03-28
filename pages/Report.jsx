import { useLang } from '../context/LangContext.jsx'
import { getProject } from '../utils/storage.js'

export default function Report({ projectId, onBack }) {
  const { t, lang } = useLang()
  const project = getProject(projectId)

  if (!project) {
    return (
      <div className="page-loading">
        <span>{t.loading}</span>
      </div>
    )
  }

  const notes = project.notes || []
  const photos = project.photos || []
  const stats = project.stats || {}

  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB'
  const createdDate = new Date(project.createdAt).toLocaleDateString(locale)
  const nowDate = new Date().toLocaleDateString(locale)

  const scoreRows = [
    { icon: '☀️', label: t.analysisLight, score: 85, status: t.excellent },
    { icon: '💨', label: t.analysisWind,  score: 60, status: t.medium },
    { icon: '🌿', label: t.analysisGreen, score: 70, status: t.good },
    { icon: '🔊', label: t.analysisNoise, score: 35, status: t.needsAttention },
  ]

  const scoreColor = (s) =>
    s >= 70 ? 'var(--accent)' : s >= 50 ? 'var(--gold)' : 'var(--danger)'

  return (
    <div className="report-page">

      {/* Nav — hidden on print */}
      <div className="report-nav no-print">
        <button className="back-btn" onClick={onBack}>←</button>
        <div className="report-nav-title">{t.reportTitle}</div>
        <button className="btn-primary" onClick={() => window.print()}>
          {t.printReport}
        </button>
      </div>

      {/* Printable body */}
      <div className="report-body">

        {/* Cover */}
        <div className="report-cover">
          <div className="report-logo">SITE<span>IQ</span></div>
          <h1 className="report-project-name">{project.name}</h1>
          <p className="report-meta">
            {project.type}{project.type && project.climate ? ' · ' : ''}{project.climate}
          </p>
          <p className="report-date">
            {t.locationCoords}: {project.coords || '—'} · {createdDate}
          </p>
        </div>

        {/* Stats */}
        <div className="report-section">
          <h2>{t.envData}</h2>
          <div className="report-data-grid">
            {[
              { icon: '📏', val: project.area ? `${Number(project.area).toLocaleString()} m²` : '—', label: t.siteArea },
              { icon: '📍', val: project.coords || '—', label: t.locationCoords },
              { icon: '🌍', val: project.climate || '—', label: t.climate },
              { icon: '📸', val: stats.photos ?? 0, label: t.photos },
              { icon: '📝', val: stats.notes ?? 0, label: t.notesCount },
              { icon: '⚠️', val: stats.issues ?? 0, label: t.issues },
            ].map((item, i) => (
              <div key={i} className="rdg-item">
                <div className="rdg-icon">{item.icon}</div>
                <div className="rdg-val">{item.val}</div>
                <div className="rdg-lab">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="report-section">
          <h2>{t.notes} ({notes.length})</h2>
          {notes.length === 0 ? (
            <p className="report-empty">—</p>
          ) : (
            notes.map((n) => (
              <div key={n.id} className="report-note">
                <div className="rn-header">
                  <span>{n.type || '📝'}</span>
                  <span>{new Date(n.timestamp).toLocaleString(locale)}</span>
                </div>
                <div className="rn-text">{n.text}</div>
                {n.audioUrl && (
                  <audio
                    className="rn-audio"
                    controls
                    preload="metadata"
                    src={n.audioUrl}
                  />
                )}
                {n.coords && (
                  <div className="rn-loc">
                    📍 {n.coords.lat?.toFixed(5)}°N, {n.coords.lng?.toFixed(5)}°E
                    {n.coords.accuracy != null && ` ±${Math.round(n.coords.accuracy)}m`}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Photos */}
        {photos.length > 0 && (
          <div className="report-section">
            <h2>{t.photos} ({photos.length})</h2>
            <div className="report-photos-grid">
              {photos.slice(0, 12).map((p) => (
                <div key={p.id} className="rpg-item">
                  <img src={p.dataUrl} alt="site" />
                  {p.coords && (
                    <div className="rpg-loc">
                      📍 {p.coords.lat?.toFixed(4)}°, {p.coords.lng?.toFixed(4)}°
                    </div>
                  )}
                  {(p.label || p.bearing != null || p.elevation != null) && (
                    <div className="rpg-meta">
                      {p.label || 'Photo'}
                      {p.bearing != null ? ` | bearing ${Math.round(p.bearing)}deg` : ''}
                      {p.elevation != null ? ` | elev ${Math.round(p.elevation)}m` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Environmental scores */}
        <div className="report-section">
          <h2>{t.envAnalysis}</h2>
          <div className="report-score-wrap">
            <div className="report-score-big">73</div>
            <div className="report-score-label">/ 100</div>
          </div>
          <p className="report-analysis-note">{t.autoAnalysis}</p>

          {scoreRows.map((row, i) => (
            <div key={i} className="report-score-row">
              <span className="rsr-icon">{row.icon}</span>
              <span className="rsr-label">{row.label}</span>
              <div className="rsr-bar">
                <div
                  className="rsr-fill"
                  style={{
                    width: `${row.score}%`,
                    background: scoreColor(row.score),
                  }}
                />
              </div>
              <span className="rsr-val">{row.score}%</span>
              <span className="rsr-status">{row.status}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="report-footer">
          <span>SITEIQ — {t.reportTitle}</span>
          <span>{nowDate}</span>
        </div>

      </div>
    </div>
  )
}
