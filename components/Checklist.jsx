import { useLang } from '../context/LangContext.jsx'
import { checklistData } from '../i18n/translations.js'

export default function Checklist({ done, onChange }) {
  const { lang } = useLang()
  const data = checklistData[lang] || checklistData.ar

  const toggle = (catIdx, itemIdx) => {
    const key = `${catIdx}_${itemIdx}`
    onChange({ ...done, [key]: !done[key] })
  }

  return (
    <div className="checklist-wrap">
      {data.map((cat, ci) => (
        <div key={ci}>
          <div className="cl-cat">{cat.cat}</div>
          {cat.items.map((item, ii) => {
            const key = `${ci}_${ii}`
            const isDone = Boolean(done?.[key])
            return (
              <div
                key={`${ci}-${ii}`}
                className={`cl-item${isDone ? ' done' : ''}`}
                onClick={() => toggle(ci, ii)}
              >
                <div className="cl-box">{isDone ? '✓' : ''}</div>
                <div className="cl-text">{item}</div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
