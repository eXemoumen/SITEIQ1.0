# SiteIQ — Design System
**Version:** 1.0 | **Date:** March 2026

---

## 1. Design Philosophy

### Concept: "Topographic Precision"

SiteIQ lives in the field — harsh sunlight, one-handed use, dirty gloves, dusty screens. Its design language borrows from **military cartography and scientific instrumentation**: high-contrast, information-dense, unambiguous, and built to perform under pressure. No decoration for decoration's sake. Every visual element earns its place by communicating something.

The interface feels like a **precision instrument**, not a productivity app. When an architect opens SiteIQ on a rooftop at noon, the UI should feel as reliable and readable as a Brunton compass.

### Design Principles

| Principle | Meaning in Practice |
|-----------|-------------------|
| **Legibility First** | All text readable in direct sunlight on a mobile screen |
| **Spatial Honesty** | Every UI element has a clear location function — nothing floats without purpose |
| **Controlled Density** | Data-rich without feeling cluttered — use hierarchy, not whitespace, to breathe |
| **RTL Native** | Arabic is a first-class language, not an afterthought — layouts are mirrored by design |
| **Zero Cognitive Load in Field** | Critical actions (camera, note, track toggle) reachable with one thumb |

---

## 2. Color System

### Base Palette

```css
:root {
  /* ── Backgrounds ── */
  --color-bg-base:       #0F1117;   /* Deep field slate — primary app background */
  --color-bg-surface:    #181C27;   /* Cards, drawers, modals */
  --color-bg-elevated:   #222840;   /* Inputs, active states, hover layers */
  --color-bg-overlay:    #0F111799; /* Map overlays, dimmed backdrop */

  /* ── Terrain Accent (Primary) ── */
  --color-terrain-400:   #C9A96E;   /* Warm ochre — primary accent, CTAs */
  --color-terrain-300:   #E2C98A;   /* Light ochre — hover state, highlights */
  --color-terrain-200:   #F0DEB0;   /* Pale wheat — secondary accent text */
  --color-terrain-600:   #8B6F3E;   /* Deep amber — pressed states */

  /* ── GPS / Live Data (Secondary) ── */
  --color-gps-active:    #4ECDC4;   /* Teal — live GPS tracking, active indicators */
  --color-gps-dim:       #4ECDC455; /* Teal dim — path trails */
  --color-gps-pulse:     #7EDDD8;   /* Bright teal — pulse animation rings */

  /* ── Environmental Data ── */
  --color-sun:           #FFB703;   /* Solar yellow — sun direction, daylight data */
  --color-wind:          #74C0FC;   /* Sky blue — wind indicators */
  --color-shade:         #6C757D;   /* Neutral grey — shaded zone overlays */
  --color-vegetation:    #52B788;   /* Terrain green — vegetation zones */

  /* ── Status ── */
  --color-success:       #52B788;
  --color-warning:       #FFB703;
  --color-error:         #E63946;
  --color-info:          #74C0FC;

  /* ── Text ── */
  --color-text-primary:  #F0EDE4;   /* Warm off-white — primary text */
  --color-text-secondary:#A89F8C;   /* Warm mid-grey — labels, metadata */
  --color-text-muted:    #5C5649;   /* Dark warm-grey — disabled, placeholder */
  --color-text-inverse:  #0F1117;   /* For text on accent backgrounds */

  /* ── Borders ── */
  --color-border-default:#2D3348;   /* Subtle dividers */
  --color-border-strong: #4A5170;   /* Active borders, inputs focused */
  --color-border-accent: #C9A96E33; /* Ochre-tinted borders for active zones */
}
```

### Color Usage Rules

- `--color-terrain-400` is used **exclusively** for primary actions and selected states. Never as a background.
- `--color-gps-active` is reserved for **live data only** — tracking, real-time coordinates, live HUD.
- Environmental colors (`--color-sun`, `--color-wind`, etc.) are used in **data visualization only**, never in generic UI.
- Never use pure white (`#FFFFFF`) — always use `--color-text-primary` for warmth and field legibility.

### Light Mode (Optional)

The app is dark by default. A light mode variant exists for office/report review:

```css
[data-theme="light"] {
  --color-bg-base:       #F5F2EC;
  --color-bg-surface:    #FFFFFF;
  --color-bg-elevated:   #EDE8DE;
  --color-text-primary:  #1A1814;
  --color-text-secondary:#5A5245;
  --color-border-default:#D4CEC4;
}
```

---

## 3. Typography

### Font Stack

| Role | Font | Weight | Source |
|------|------|--------|--------|
| Display / Hero | **Fraunces** | 300, 700 | Google Fonts |
| UI / Body | **DM Sans** | 400, 500, 600 | Google Fonts |
| Data / Coordinates | **Space Mono** | 400, 700 | Google Fonts |
| Arabic | **Noto Sans Arabic** | 400, 600 | Google Fonts |
| French fallback | DM Sans (same) | — | — |

```css
:root {
  --font-display: 'Fraunces', Georgia, serif;
  --font-body:    'DM Sans', 'Noto Sans Arabic', sans-serif;
  --font-mono:    'Space Mono', 'Courier New', monospace;
}
```

**Why this combination:**
- *Fraunces* is optical and slightly editorial — signals that the output (the report) has design intent.
- *DM Sans* is geometric, humanist, and highly legible at small sizes on mobile — never stiff.
- *Space Mono* for coordinates, measurements, and elevation data — communicates technical precision.
- *Noto Sans Arabic* is specifically engineered for digital readability in Arabic — the only acceptable choice.

### Type Scale

```css
:root {
  /* Scale — 1.25 Major Third */
  --text-xs:   0.64rem;   /* 10.2px — micro labels, tags */
  --text-sm:   0.8rem;    /* 12.8px — metadata, captions */
  --text-base: 1rem;      /* 16px   — body text */
  --text-md:   1.25rem;   /* 20px   — section labels */
  --text-lg:   1.563rem;  /* 25px   — card titles */
  --text-xl:   1.953rem;  /* 31px   — screen headers */
  --text-2xl:  2.441rem;  /* 39px   — hero / display */
  --text-3xl:  3.052rem;  /* 49px   — splash only */

  /* Line Heights */
  --leading-tight:  1.2;
  --leading-snug:   1.4;
  --leading-normal: 1.6;
  --leading-loose:  1.8;  /* Arabic body text — Arabic requires more breathing room */

  /* Letter Spacing */
  --tracking-tight: -0.02em;
  --tracking-normal: 0em;
  --tracking-wide:   0.06em;  /* Used for uppercase labels only */
  --tracking-wider:  0.12em;  /* Used for ALL CAPS category tags */
}
```

### Typography Rules

- **RTL / Arabic:** Set `line-height: var(--leading-loose)` on all Arabic body text. Arabic glyphs sit lower in their em-box.
- **Coordinates and measurements** always use `font-family: var(--font-mono)` — GPS coords, elevation, area, bearing.
- **Headings in Arabic** use `font-family: var(--font-body)` — never the Latin display font. Fraunces does not render Arabic.
- **Never** use italic in Arabic text — it renders incorrectly and looks unprofessional.
- **Labels and tags** use `text-transform: uppercase` with `letter-spacing: var(--tracking-wider)` in Latin only. Never uppercase Arabic.

---

## 4. Spacing System

Base unit: **4px (0.25rem)**

```css
:root {
  --space-1:  0.25rem;   /* 4px  */
  --space-2:  0.5rem;    /* 8px  */
  --space-3:  0.75rem;   /* 12px */
  --space-4:  1rem;      /* 16px */
  --space-5:  1.25rem;   /* 20px */
  --space-6:  1.5rem;    /* 24px */
  --space-8:  2rem;      /* 32px */
  --space-10: 2.5rem;    /* 40px */
  --space-12: 3rem;      /* 48px */
  --space-16: 4rem;      /* 64px */
  --space-20: 5rem;      /* 80px */
  --space-24: 6rem;      /* 96px */
}
```

### Layout Zones

```
Mobile (375–430px):
  Page padding:     var(--space-4)  [16px]
  Section gap:      var(--space-8)  [32px]
  Card padding:     var(--space-4)  [16px]
  Map full-bleed:   0px (edge to edge)

Tablet (768px+):
  Page padding:     var(--space-6)  [24px]
  Section gap:      var(--space-12) [48px]

Desktop (1280px+):
  Max content width: 1200px, centered
  Sidebar: 380px fixed
  Map panel: flex-1
```

---

## 5. Touch Targets & Field Ergonomics

SiteIQ is primarily used one-handed, outdoors, while walking. This imposes strict ergonomic rules:

```css
:root {
  --touch-min: 44px;      /* Absolute minimum tappable area (WCAG 2.5.5) */
  --touch-ideal: 56px;    /* Preferred — all primary field actions */
  --touch-hero: 72px;     /* FAB — Camera button, Record button */
}
```

### Thumb Zone Map (Mobile Portrait)

```
┌──────────────────┐
│  STATUS BAR      │  ← System — untouchable
│  APP HEADER      │  ← Logo + Project name (read-only during field)
│                  │
│                  │
│    MAP / MAIN    │  ← Primary content area
│    CONTENT       │
│                  │
│                  │
│ ════════════════ │  ← Comfort zone begins
│  BOTTOM HUD      │  ← Live data (sun, wind, GPS) — read only
│ ════════════════ │
│  [📍][📝][🎙️][✅] │  ← Secondary actions (56px touch targets)
│                  │
│  [ 📷 CAPTURE ]  │  ← Primary FAB — 72px, centered, always visible
│                  │
│  NAV BAR         │
└──────────────────┘
```

### Field Mode Rules

- The **camera FAB** is always visible and cannot be hidden during an active visit session.
- No modals or drawers should fully cover the map during active tracking.
- Swipe-up sheets are preferred over full-screen navigation for quick actions.
- All destructive actions (delete, end session) require a minimum 2-step confirmation.

---

## 6. Component Library

### 6.1 Buttons

```css
/* Primary — Main CTA */
.btn-primary {
  background: var(--color-terrain-400);
  color: var(--color-text-inverse);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: var(--text-base);
  padding: var(--space-3) var(--space-6);
  border-radius: 8px;
  border: none;
  min-height: var(--touch-ideal);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  transition: background 150ms ease, transform 80ms ease;
}
.btn-primary:hover  { background: var(--color-terrain-300); }
.btn-primary:active { background: var(--color-terrain-600); transform: scale(0.98); }

/* Ghost — Secondary */
.btn-ghost {
  background: transparent;
  color: var(--color-terrain-400);
  border: 1.5px solid var(--color-terrain-400);
  /* same sizing as primary */
}

/* Danger */
.btn-danger {
  background: transparent;
  color: var(--color-error);
  border: 1.5px solid var(--color-error);
}

/* Icon Button (Field Actions) */
.btn-icon {
  width: var(--touch-ideal);
  height: var(--touch-ideal);
  border-radius: 50%;
  background: var(--color-bg-elevated);
  border: 1.5px solid var(--color-border-default);
  display: flex; align-items: center; justify-content: center;
  color: var(--color-text-primary);
  transition: background 150ms ease, border-color 150ms ease;
}
.btn-icon.active {
  background: var(--color-gps-active);
  border-color: var(--color-gps-active);
  color: var(--color-bg-base);
  box-shadow: 0 0 0 4px var(--color-gps-dim);
}

/* Camera FAB */
.btn-camera {
  width: var(--touch-hero);
  height: var(--touch-hero);
  border-radius: 50%;
  background: var(--color-terrain-400);
  border: 3px solid var(--color-terrain-200);
  box-shadow: 0 4px 24px rgba(201, 169, 110, 0.35);
  color: var(--color-text-inverse);
}
```

### 6.2 Cards

```css
.card {
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border-default);
  border-radius: 12px;
  padding: var(--space-4);
  position: relative;
  overflow: hidden;
}

/* Accent left border — used for active/selected states */
.card.card--active {
  border-left: 3px solid var(--color-terrain-400);
  padding-left: calc(var(--space-4) - 2px);
}

/* Photo card */
.card--photo {
  padding: 0;
  border-radius: 10px;
  overflow: hidden;
  aspect-ratio: 4/3;
  position: relative;
}
.card--photo .geo-stamp {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  background: linear-gradient(transparent, rgba(15,17,23,0.9));
  padding: var(--space-3);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-primary);
}
```

### 6.3 Inputs & Forms

```css
.input {
  background: var(--color-bg-elevated);
  border: 1.5px solid var(--color-border-default);
  border-radius: 8px;
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-body);
  font-size: var(--text-base);
  color: var(--color-text-primary);
  min-height: var(--touch-ideal);
  width: 100%;
  transition: border-color 150ms ease;
}
.input:focus {
  outline: none;
  border-color: var(--color-terrain-400);
  box-shadow: 0 0 0 3px rgba(201, 169, 110, 0.15);
}
.input::placeholder { color: var(--color-text-muted); }

/* Coordinate input — mono font */
.input--coord {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.03em;
}

/* Arabic input — RTL forced */
.input[lang="ar"] {
  direction: rtl;
  text-align: right;
  font-family: var(--font-body);
  line-height: var(--leading-loose);
}
```

### 6.4 Labels & Tags

```css
.label {
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-2);
  display: block;
}
/* Arabic label — no uppercase */
.label[lang="ar"] {
  text-transform: none;
  letter-spacing: 0;
  font-size: var(--text-sm);
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border-radius: 100px;
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}
.tag--gps     { background: rgba(78, 205, 196, 0.15); color: var(--color-gps-active); }
.tag--sun     { background: rgba(255, 183, 3, 0.15);  color: var(--color-sun); }
.tag--wind    { background: rgba(116, 192, 252, 0.15);color: var(--color-wind); }
.tag--zone    { background: rgba(201, 169, 110, 0.15);color: var(--color-terrain-400); }
.tag--pending { background: rgba(92, 86, 73, 0.3);    color: var(--color-text-muted); }
```

### 6.5 Live HUD Strip

```css
.hud {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: rgba(15, 17, 23, 0.85);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--color-border-default);
}

.hud-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  flex: 1;
}
.hud-item__value {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-text-primary);
}
.hud-item__label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
}
.hud-item--active .hud-item__value { color: var(--color-gps-active); }
.hud-item--sun    .hud-item__value { color: var(--color-sun); }
.hud-item--wind   .hud-item__value { color: var(--color-wind); }
```

---

## 7. Map Design System

### Map Style

Use **Mapbox Dark Style** (`mapbox://styles/mapbox/dark-v11`) as the base. Customize:

```javascript
// Mapbox layer overrides
const mapStyleOverrides = {
  background: '#0F1117',
  waterColor: '#1A2035',
  landColor: '#181C27',
  roadColor: '#2D3348',
  roadMinorColor: '#222840',
  buildingColor: '#222840',
  buildingExtrusion: '#2D3348',
  labelColor: '#A89F8C',
  labelFont: ['DM Sans Regular'],
};
```

### Map Overlay Colors

```javascript
const mapLayers = {
  siteBoundary: {
    fill: 'rgba(201, 169, 110, 0.08)',
    stroke: '#C9A96E',
    strokeWidth: 2,
    strokeDash: [6, 4],
  },
  gpsTrack: {
    color: '#4ECDC4',
    width: 3,
    opacity: 0.85,
  },
  gpsCurrentPosition: {
    outerRing: '#4ECDC4',
    outerRingOpacity: 0.25,
    innerDot: '#4ECDC4',
    pulseAnimation: 'gps-pulse 2s ease-out infinite',
  },
  photoPin: {
    background: '#C9A96E',
    icon: '📷',  // Replace with SVG icon
    size: 32,
    selected: { size: 40, ring: '#F0DEB0' },
  },
  notePin: {
    background: '#74C0FC',
    size: 28,
  },
  voicePin: {
    background: '#52B788',
    size: 28,
  },
  zones: {
    // Zone fills are user-colored with opacity 0.15
    strokeOpacity: 0.7,
    fillOpacity: 0.12,
    strokeWidth: 1.5,
  },
};
```

### GPS Pulse Animation

```css
@keyframes gps-pulse {
  0%   { transform: scale(1);   opacity: 0.6; }
  70%  { transform: scale(3);   opacity: 0;   }
  100% { transform: scale(3);   opacity: 0;   }
}
```

---

## 8. Icon System

Use **Phosphor Icons** (`@phosphor-icons/react`). Weight: `regular` for UI, `bold` for active states, `fill` for selected/active map pins.

### Key Icon Mappings

| Action / Concept | Icon Name | Note |
|-----------------|-----------|------|
| GPS Tracking | `NavigationArrow` | `fill` when active |
| Camera Capture | `Camera` | always `bold` |
| Voice Note | `Microphone` | `fill` when recording |
| Text Note | `PencilSimple` | |
| Zone Draw | `Polygon` | |
| Sun Direction | `Sun` | `fill`, colored `--color-sun` |
| Wind | `Wind` | colored `--color-wind` |
| Slope / Terrain | `Mountains` | |
| Photo Pin | `Image` | |
| Project | `Folder` | |
| Report | `FileText` | |
| Export PDF | `FilePdf` | |
| Settings | `Gear` | |
| Language | `Translate` | |
| Checklist | `CheckSquare` | |
| Elevation | `ArrowUp` (mono font value) | |

### Icon Sizing

```css
:root {
  --icon-xs:  14px;  /* inline in text */
  --icon-sm:  18px;  /* metadata, tags */
  --icon-md:  22px;  /* standard UI */
  --icon-lg:  28px;  /* section headers */
  --icon-xl:  36px;  /* FAB */
  --icon-2xl: 48px;  /* splash / empty states */
}
```

---

## 9. Data Visualization

### Sun Path Diagram

- **Background**: `--color-bg-surface` circle
- **Cardinal points**: `--color-text-secondary`, `font-family: var(--font-mono)`, `font-size: var(--text-xs)`
- **Summer solstice arc**: `--color-sun` at 60% opacity, dashed
- **Winter solstice arc**: `--color-sun` at 30% opacity, dashed
- **Current sun position**: filled circle `--color-sun`, 10px radius with glow `box-shadow: 0 0 12px var(--color-sun)`
- **Equinox arc**: `--color-sun` at 45% opacity, solid

### Wind Rose

- **Background**: `--color-bg-surface` octagon
- **Bars**: `--color-wind` at varying opacity (frequency-proportional)
- **Cardinal labels**: `font-family: var(--font-mono)`, `--color-text-secondary`
- **Dominant direction arrow**: `--color-wind` solid, 3px stroke

### Terrain Cross-Section

- **Line**: `--color-terrain-400`, 2px stroke
- **Fill under line**: gradient from `rgba(201,169,110,0.25)` to transparent
- **Axis labels**: `font-family: var(--font-mono)`, `font-size: var(--text-xs)`, `--color-text-secondary`
- **Grid lines**: `--color-border-default`, 1px, dashed

### Elevation Readout

```
┌─────────────────┐
│  ↑ 847 m        │  ← Space Mono bold, --color-terrain-400
│  ELEVATION      │  ← Uppercase label, --color-text-secondary
└─────────────────┘
```

---

## 10. Animation & Transitions

```css
:root {
  /* Duration */
  --duration-fast:    100ms;
  --duration-normal:  200ms;
  --duration-slow:    350ms;
  --duration-reveal:  500ms;

  /* Easing */
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);   /* springy exit */
  --ease-in-out: cubic-bezier(0.45, 0, 0.55, 1);
  --ease-snap:   cubic-bezier(0.34, 1.56, 0.64, 1); /* slight overshoot */
}
```

### Motion Rules

- **Field session** — minimal animations. GPS tracking is serious work. No decorative motion.
- **Report / Dashboard** — richer reveals. Staggered card entrances on load.
- **Sheets / Modals** — slide-up from bottom, `--duration-slow`, `--ease-out`.
- **Map pin drop** — scale from 0 to 1 with `--ease-snap`, 200ms.
- **GPS pulse** — always running when tracking is active (2s loop).
- **Reduce motion** — respect `prefers-reduced-motion: reduce` — disable all decorative animations.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 11. RTL / Multilingual Layout Rules

### Direction Switch

```jsx
// Root layout
<html dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
```

### RTL-Specific Overrides

```css
[dir="rtl"] .card--active {
  border-left: none;
  border-right: 3px solid var(--color-terrain-400);
  padding-left: var(--space-4);
  padding-right: calc(var(--space-4) - 2px);
}

[dir="rtl"] .hud {
  flex-direction: row-reverse;
}

[dir="rtl"] .btn-icon-label {
  flex-direction: row-reverse;
}
```

### Font Loading by Language

```css
/* Load Arabic font only when needed */
[lang="ar"] body {
  font-family: 'Noto Sans Arabic', sans-serif;
  line-height: var(--leading-loose);
}

/* French and English share DM Sans */
[lang="fr"] body,
[lang="en"] body {
  font-family: 'DM Sans', sans-serif;
  line-height: var(--leading-normal);
}
```

### Language Toggle Component

```
  ┌──────────────────────────────┐
  │  [ عربية ]  [ Français ]  [ English ]  │
  └──────────────────────────────┘
  
  Active: bg --color-terrain-400, text --color-text-inverse
  Inactive: bg transparent, text --color-text-secondary
  Border-radius: 8px pill segmented control
```

---

## 12. Screen Inventory

### Screen List

| Screen | Route | Phase |
|--------|-------|-------|
| Splash / Onboarding | `/` | All |
| Project List (Home) | `/projects` | All |
| New Project | `/projects/new` | Pre-visit |
| Project Detail | `/projects/:id` | All |
| Pre-visit Setup | `/projects/:id/setup` | Pre-visit |
| Active Field Session | `/projects/:id/visit/:visitId` | Field |
| Visit Review | `/projects/:id/visit/:visitId/review` | Post-visit |
| Report View | `/projects/:id/report` | Post-visit |
| Settings | `/settings` | All |

### Key Screen Layouts

#### Home — Project List
```
HEADER: [SiteIQ logo] [+ New Project]
SEARCH INPUT
─────────────────
[Project Card]     ← Most recent first
  Name / Date
  Last visit summary
  [Active session badge if ongoing]
[Project Card]
...
```

#### Active Field Session (Map Screen)
```
HEADER: [← back] [Project Name] [⏱ 00:42:11] [⏹ End]
─────────────────────────────────────────────
│                                           │
│              FULL-BLEED MAP               │
│          (GPS track overlaid)             │
│                                           │
─────────────────────────────────────────────
HUD: [☀️ 248° SE] [💨 12 km/h N] [↑ 847m] [GPS ±3m]
─────────────────────────────────────────────
ACTIONS: [📍 Zone] [📝 Note] [🎙️ Voice] [✅ Check]
─────────────────────────────────────────────
              [ 📷  CAPTURE ]
─────────────────────────────────────────────
```

#### Report Screen
```
HEADER: [← back] [Project Name] [⤓ Export PDF]
─────────────────────────────────────────────
[Interactive Map — all pins visible]        
─────────────────────────────────────────────
[Sun Path Diagram]  [Wind Rose]             
─────────────────────────────────────────────
[Terrain Cross-Section]                     
─────────────────────────────────────────────
PHOTOS GALLERY (geotagged grid)             
─────────────────────────────────────────────
NOTES (grouped by zone)                     
─────────────────────────────────────────────
CHECKLIST COMPLETION STATUS                 
─────────────────────────────────────────────
```

---

## 13. PDF Report Design

### A4 Layout Structure

```
┌─────────────────────────────────────────────┐
│ ▐███ SITEIQ          [Project Name]  [Date] │  ← Header bar, --color-terrain-400 left stripe
├─────────────────────────────────────────────┤
│                                             │
│  SITE OVERVIEW MAP (full-width)             │
│  + GPS track + all pins                    │
│                                             │
├──────────────┬──────────────────────────────┤
│ SUN PATH     │  WIND ROSE                  │
│ DIAGRAM      │                             │
├──────────────┴──────────────────────────────┤
│  TERRAIN CROSS-SECTION (full width)        │
├─────────────────────────────────────────────┤
│  PHOTOS (2-column grid with geo stamps)    │
├─────────────────────────────────────────────┤
│  FIELD NOTES (by zone)                     │
├─────────────────────────────────────────────┤
│  CHECKLIST SUMMARY                         │
├─────────────────────────────────────────────┤
│ Exported from SiteIQ · GPS verified · [date/time] │  ← Footer
└─────────────────────────────────────────────┘
```

### PDF Typography

- Headings: Fraunces 16pt, color: `#C9A96E`
- Body: DM Sans 10pt, color: `#1A1814`
- Coordinates/data: Space Mono 8pt, color: `#5A5245`
- Background: White (`#FFFFFF`) — printer-friendly
- Accent bar: 4px left border in `#C9A96E` for section headings

---

## 14. Accessibility

| Rule | Standard |
|------|---------|
| Minimum contrast ratio | 4.5:1 for text, 3:1 for UI components |
| Touch target minimum | 44×44px |
| Focus ring | 2px solid `--color-terrain-400`, 2px offset |
| ARIA labels | All icon-only buttons must have `aria-label` |
| Screen reader | Map area has `role="application"` + `aria-label` |
| Color not sole indicator | GPS tracking active = color + animated ring + text label |

---

## 15. Design Tokens — Tailwind Config

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        terrain: {
          200: '#F0DEB0',
          300: '#E2C98A',
          400: '#C9A96E',
          600: '#8B6F3E',
        },
        gps: {
          active: '#4ECDC4',
          dim: 'rgba(78, 205, 196, 0.33)',
        },
        env: {
          sun:       '#FFB703',
          wind:      '#74C0FC',
          shade:     '#6C757D',
          greenery:  '#52B788',
        },
        surface: {
          base:     '#0F1117',
          card:     '#181C27',
          elevated: '#222840',
        },
        border: {
          default: '#2D3348',
          strong:  '#4A5170',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body:    ['DM Sans', 'Noto Sans Arabic', 'sans-serif'],
        mono:    ['Space Mono', 'Courier New', 'monospace'],
      },
      borderRadius: {
        card:   '12px',
        input:  '8px',
        pill:   '100px',
      },
    },
  },
};
```

---

*This document is the single source of truth for all visual decisions in SiteIQ. Any deviation requires a documented decision in the changelog.*

## Changelog
| Version | Date | Author | Change |
|---------|------|--------|--------|
| 1.0 | March 2026 | Moumen | Initial design system |