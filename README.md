# SITEIQ — React v2

## Setup (3 commands)

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Project structure

```
src/
├── App.jsx                    # Page router
├── main.jsx                   # Entry point
├── styles/global.css          # All styles
├── i18n/translations.js       # AR / FR / EN strings + checklist
├── context/
│   ├── LangContext.jsx        # Language state
│   └── ToastContext.jsx       # Toast notifications
├── hooks/
│   ├── useWeather.js          # Open-Meteo API + sun math
│   └── useGPS.js              # GPS watchPosition + path
├── utils/
│   ├── storage.js             # localStorage CRUD
│   └── sunCalc.js             # Solar position math
├── pages/
│   ├── Splash.jsx
│   ├── Projects.jsx
│   ├── Setup.jsx
│   ├── Analysis.jsx
│   └── Report.jsx
└── components/
    ├── LangSwitcher.jsx
    ├── MapView.jsx
    ├── SunArc.jsx
    ├── NoteModal.jsx
    └── Checklist.jsx
```

## APIs used (all free, no key needed)

| API | Purpose |
|-----|---------|
| Open-Meteo `/forecast` | Temperature, wind, humidity |
| Open-Meteo `/elevation` | Altitude + slope |
| OpenStreetMap tiles | Base map |
| ArcGIS World Imagery | Satellite tiles |
| OpenTopoMap tiles | Topo map |
| Browser Geolocation | GPS tracking |
| `<input capture>` | Camera with GPS |
| SunCalc (inline math) | Solar position |

## Bugs fixed in v2

- `useGPS`: GPS watcher no longer restarts on every render (stable ref pattern)
- `useWeather`: fetch cleanup prevents state update after unmount
- `Analysis`: all hooks placed before conditional return (Rules of Hooks)
- `LangSwitcher`: Fragment key warning fixed
- `degToCardinal`: negative angle modulo fixed
- `storage.js`: defensive null checks throughout
- `MapView`: note markers deduplicated with a Set
- `MapView`: layer pill active state managed via DOM (no extra state)
