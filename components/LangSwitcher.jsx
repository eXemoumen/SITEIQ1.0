import { Fragment } from 'react'
import { useLang } from '../context/LangContext.jsx'

const LANGS = [
  { code: 'ar', label: 'العربية', mini: 'ع' },
  { code: 'fr', label: 'Français', mini: 'Fr' },
  { code: 'en', label: 'English', mini: 'En' },
]

export default function LangSwitcher({ mini = false }) {
  const { lang, setLang } = useLang()

  return (
    <div className={mini ? 'lang-mini' : 'lang-bar'}>
      {LANGS.map((l, i) => (
        <Fragment key={l.code}>
          <button
            className={`lang-btn${lang === l.code ? ' active' : ''}`}
            onClick={() => setLang(l.code)}
          >
            {mini ? l.mini : l.label}
          </button>
          {!mini && i < LANGS.length - 1 && (
            <span className="lang-sep">|</span>
          )}
        </Fragment>
      ))}
    </div>
  )
}
