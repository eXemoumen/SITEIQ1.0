import { useLang } from '../context/LangContext.jsx'

export default function PhotoMetaModal({
  imageSrc,
  zones = [],
  zoneId = '',
  label,
  bearing,
  elevation,
  onZoneChange,
  onLabelChange,
  onBearingChange,
  onElevationChange,
  onSave,
  onCancel,
}) {
  const { t } = useLang()
  const copy = {
    title: t.photoMetaTitle || 'Photo Metadata',
    label: t.photoLabel || 'Label',
    labelPh: t.photoLabelPlaceholder || 'e.g. View North, Facade Defect',
    bearing: t.photoBearing || 'Bearing (deg)',
    elevation: t.photoElevation || 'Elevation (m)',
    zone: t.zoneLabel || 'Zone',
    noZone: t.noZone || 'No zone',
    cancel: t.cancel || 'Cancel',
    save: t.savePhotoMeta || 'Save Photo',
  }

  return (
    <div className="modal-overlay open" onClick={onCancel}>
      <div className="modal photo-meta-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{copy.title}</h2>

        <div className="photo-meta-preview-wrap">
          <img src={imageSrc} alt="captured site" className="photo-meta-preview" />
        </div>

        <div className="form-group">
          <label className="form-label">{copy.label}</label>
          <input
            className="form-input"
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            placeholder={copy.labelPh}
          />
        </div>

        <div className="photo-meta-grid">
          <div className="form-group">
            <label className="form-label">{copy.bearing}</label>
            <input
              className="form-input"
              value={bearing}
              onChange={(e) => onBearingChange(e.target.value)}
              inputMode="decimal"
            />
          </div>
          <div className="form-group">
            <label className="form-label">{copy.elevation}</label>
            <input
              className="form-input"
              value={elevation}
              onChange={(e) => onElevationChange(e.target.value)}
              inputMode="decimal"
            />
          </div>
        </div>

        {zones.length > 0 && (
          <div className="form-group">
            <label className="form-label">{copy.zone}</label>
            <select
              className="form-input"
              value={zoneId || ''}
              onChange={(e) => onZoneChange?.(e.target.value)}
            >
              <option value="">{copy.noZone}</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onCancel}>
            {copy.cancel}
          </button>
          <button className="btn-primary" onClick={onSave}>
            {copy.save}
          </button>
        </div>
      </div>
    </div>
  )
}
