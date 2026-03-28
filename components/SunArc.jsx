export default function SunArc({ sun, t }) {
  return (
    <div className="sun-arc-box">
      <div className="sun-arc-label">{t.sunPath}</div>
      <svg viewBox="0 0 260 80" style={{ width: '100%' }} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8F0EB" stopOpacity="0.7" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <path d="M20,73 Q130,-8 240,73" stroke="#B8962E" strokeWidth="1.5" strokeDasharray="5 3" fill="none" />
        <path d="M20,73 Q130,-8 240,73 L240,75 L20,75 Z" fill="url(#skyG)" />
        <line x1="10" y1="75" x2="250" y2="75" stroke="#C4BDB0" strokeWidth="1" />
        {sun && sun.isDay && (
          <>
            <circle cx={sun.sunX} cy={sun.sunY} r="14" fill="#F5A623" opacity="0.15" />
            <circle cx={sun.sunX} cy={sun.sunY} r="8" fill="#F5A623" opacity="0.9" />
          </>
        )}
      </svg>
      <div className="sun-times">
        <span>🌅 {sun ? sun.sunrise : '—'}</span>
        <span>☀️ {sun ? sun.noon : '—'}</span>
        <span>🌇 {sun ? sun.sunset : '—'}</span>
      </div>
    </div>
  )
}
