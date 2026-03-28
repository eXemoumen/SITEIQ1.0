import { useLang } from '../context/LangContext.jsx'
import LangSwitcher from '../components/LangSwitcher.jsx'

export default function Splash({ onStart }) {
  const { t } = useLang()

  return (
    <div className="splash-page">
      <div className="splash-bg">
        <div className="splash-grain" />
        <div className="splash-circle c1" />
        <div className="splash-circle c2" />
      </div>

      <div className="splash-content">
        <LangSwitcher />

        <h1 className="splash-logo">
          SITE<span>IQ</span>
        </h1>

        <p className="splash-tagline">{t.appTagline}</p>
        <div className="splash-line" />
        <p className="splash-desc">{t.splashDesc}</p>

        <button className="splash-cta" onClick={onStart}>
          {t.startBtn}
        </button>
      </div>
    </div>
  )
}
