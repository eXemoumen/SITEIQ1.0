import { useState } from 'react'
import { useLang } from '../context/LangContext.jsx'

export default function NoteModal({
  coords,
  zones = [],
  zoneId = '',
  onZoneChange,
  onSave,
  onClose,
}) {
  const { t } = useLang()

  const TAGS = [t.tagPhoto, t.tagEnv, t.tagSun, t.tagIssue, t.tagWind, t.tagNoise, t.tagMovement]

  const [selectedTag, setSelectedTag] = useState(TAGS[1])
  const [text, setText] = useState('')

  const handleSave = () => {
    onSave({ type: selectedTag, text: text.trim(), coords, zoneId: zoneId || null })
    setText('')
  }

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{t.addNote}</h2>

        {coords && (
          <div className="modal-location-badge">
            📍 {coords.lat.toFixed(5)}°N, {coords.lng.toFixed(5)}°E
            {coords.accuracy != null && ` — ±${Math.round(coords.accuracy)}m`}
          </div>
        )}

        <div className="modal-tags-row">
          {TAGS.map((tag) => (
            <button
              key={tag}
              className={`mtag${selectedTag === tag ? ' active' : ''}`}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        {zones.length > 0 && (
          <div className="form-group">
            <label className="form-label">{t.zoneLabel || 'Zone'}</label>
            <select
              className="form-input"
              value={zoneId || ''}
              onChange={(e) => onZoneChange?.(e.target.value)}
            >
              <option value="">{t.noZone || 'No zone'}</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <textarea
          className="modal-textarea"
          rows={4}
          placeholder={t.noteTextPh}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>{t.cancel}</button>
          <button className="btn-primary" onClick={handleSave}>{t.saveNote}</button>
        </div>
      </div>
    </div>
  )
}
