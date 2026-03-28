import { useState, useEffect } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { getProjects, deleteProject, updateProject } from '../utils/storage.js'
import LangSwitcher from '../components/LangSwitcher.jsx'

export default function Projects({ onNewProject, onOpenProject }) {
  const { t, lang } = useLang()
  const [projects, setProjects] = useState([])
  const [renameTarget, setRenameTarget] = useState(null) // { id, name }
  const [newName, setNewName] = useState('')

  // Reload whenever page becomes active or language changes
  useEffect(() => {
    setProjects(getProjects())
  }, [lang])

  const refresh = () => setProjects(getProjects())

  const handleDelete = (e, id) => {
    e.stopPropagation()
    if (!window.confirm(t.confirmDelete)) return
    deleteProject(id)
    refresh()
  }

  const openRename = (e, p) => {
    e.stopPropagation()
    setRenameTarget(p)
    setNewName(p.name)
  }

  const confirmRename = () => {
    if (!newName.trim() || !renameTarget) return
    updateProject(renameTarget.id, { name: newName.trim() })
    setRenameTarget(null)
    refresh()
  }

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString(
        lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB'
      )
    } catch {
      return '—'
    }
  }

  return (
    <div className="projects-page">
      {/* ── Header ── */}
      <header className="projects-header">
        <div className="ph-logo">
          SITE<span>IQ</span>
        </div>
        <h1 className="ph-title">{t.myProjects}</h1>
        <div className="ph-actions">
          <LangSwitcher mini />
          <button className="btn-primary" onClick={onNewProject}>
            {t.newProject}
          </button>
        </div>
      </header>

      {/* ── Empty state ── */}
      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗺️</div>
          <h2 className="empty-title">{t.noProjects}</h2>
          <p className="empty-sub">{t.noProjectsSub}</p>
          <button className="btn-primary" onClick={onNewProject}>
            {t.newProject}
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((p) => (
            <div
              key={p.id}
              className="project-card"
              onClick={() => onOpenProject(p.id)}
            >
              <span className="pc-badge">{p.type || '—'}</span>
              <h3 className="pc-name">{p.name}</h3>
              <p className="pc-meta">
                {t.lastEdited}: {formatDate(p.updatedAt)}
              </p>
              <p className="pc-coords">📍 {p.coords || '—'}</p>
              <div className="pc-stats">
                <span>📸 {p.stats?.photos ?? 0}</span>
                <span>📝 {p.stats?.notes ?? 0}</span>
                <span>⚠️ {p.stats?.issues ?? 0}</span>
              </div>
              <div className="pc-actions">
                <button className="pc-btn" onClick={(e) => openRename(e, p)}>
                  ✏️ {t.rename}
                </button>
                <button
                  className="pc-btn danger"
                  onClick={(e) => handleDelete(e, p.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Rename Modal ── */}
      {renameTarget && (
        <div
          className="modal-overlay open"
          onClick={() => setRenameTarget(null)}
        >
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">{t.renameTitle}</h2>
            <input
              className="form-input"
              style={{ marginTop: 12, marginBottom: 4 }}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
              autoFocus
            />
            <div className="modal-actions" style={{ marginTop: 12 }}>
              <button
                className="btn-secondary"
                onClick={() => setRenameTarget(null)}
              >
                {t.cancel}
              </button>
              <button className="btn-primary" onClick={confirmRename}>
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
