# Product Requirements Document
# SiteIQ — Intelligent Architectural Site Analysis Platform

**Version:** 1.0  
**Date:** March 2026  
**Authors:** Zineb Soumiiy, Moumen  
**Status:** Draft

---

## 1. Executive Summary

SiteIQ is a multilingual (Arabic / French / English) mobile-first web application that assists architecture students and practitioners through the full lifecycle of a site analysis visit — from pre-visit preparation, through real-time field documentation, to automated report generation. It addresses the structural gap between fragmented, context-free field notes and the rigorous, spatially-anchored analysis that quality architectural design demands.

---

## 2. Problem Statement

### 2.1 User Pain Points (Observed)
| # | Problem | Impact |
|---|---------|--------|
| P1 | Notes taken during site visits are disorganized and not tied to physical locations | Critical data is lost or misattributed after leaving the site |
| P2 | Photos lack spatial context — no record of where or at what angle they were taken | Photos become useless for technical analysis |
| P3 | Visual impressions dominate during visits, causing analysts to miss technical details | Incomplete environmental data collection |
| P4 | Time pressure during bounded site visits | Analysts cannot simultaneously observe, record, and analyze |

### 2.2 User Pain Points (Structural — Not Immediately Obvious)
| # | Problem | Impact |
|---|---------|--------|
| P5 | No scientific verification of directional/slope estimates made by eye | Design decisions built on inaccurate field data |
| P6 | Distance and scale estimation errors are systematic and undetected | Site plans based on incorrect dimensions |
| P7 | Invisible environmental data (noise, wind, humidity, temperature) is ignored | Post-occupancy comfort issues |
| P8 | Field documentation is non-shareable — handwritten notes cannot be understood by teammates or reviewers | Collaboration and review is blocked |
| P9 | Site conditions are time-dependent (sunlight, shadow, pedestrian flow) but visits happen at one fixed moment | Analysis represents only a snapshot, not the full temporal reality |
| P10 | Historical site data (what existed 10–20 years ago) is never gathered | Contextual design errors |
| P11 | Regulatory data (setbacks, protected zones, zoning laws) requires separate research | Compliance risks discovered too late |
| P12 | Field data and digital maps remain completely disconnected after the visit | Rework duplication when moving to design software |

---

## 3. Product Vision

> **"One app. Three phases. Zero lost data."**  
> SiteIQ transforms the site visit from a chaotic note-taking exercise into a structured, GPS-verified, scientifically enriched, and instantly shareable analysis package.

---

## 4. Target Users

| Role | Context | Key Need |
|------|---------|----------|
| Architecture student | Site visit for academic project | Structured, guided field workflow |
| Junior architect | Client project pre-design analysis | Reliable documentation with geoproof |
| Urban planner | Area feasibility assessment | Aggregated multi-site data |
| Project team | Collaborative multi-visit analysis | Shared project workspace |

---

## 5. Scope

### 5.1 In Scope (MVP)
- Project management workspace (create, rename, archive projects)
- Pre-visit: site boundary drawing, auto-fetched environmental data
- Field: GPS tracking + geotagged photos from device camera
- Field: voice notes and text notes pinned to map locations
- Field: live sun direction, wind, slope indicators
- Post-visit: interactive annotated map report
- Post-visit: PDF export
- Multilingual UI: Arabic, French, English (user-selectable)

### 5.2 Out of Scope (MVP)
- Drone/LiDAR 3D modeling
- DWG/BIM export
- Real-time team collaboration (live sync)
- Regulatory zoning overlay (Phase 2)
- Historical satellite imagery timeline (Phase 2)

---

## 6. Feature Requirements

### 6.1 Project Management

**FR-01 — Project Workspace**
- User can create a named project with a date stamp
- User can rename any project at any time
- Projects are listed in reverse chronological order
- Each project stores: site boundary, all visits, all collected data

**FR-02 — Visit Sessions**
- Multiple field visits can be added to one project
- Each visit records: date, time, duration, GPS track, all captured data

---

### 6.2 Phase 1 — Pre-Visit Preparation

**FR-03 — Site Definition**
- User draws site boundary polygon on an interactive map (OpenStreetMap base)
- OR inputs GPS coordinates manually
- System computes approximate site area and perimeter

**FR-04 — Auto-Fetch Environmental Context**
- On site definition, system fetches and displays:
  - Topographic profile (Mapbox Terrain or OpenTopography API)
  - Street network and surrounding built fabric (OSM)
  - Historical climate: temperature range, rainfall, wind rose (Open-Meteo API)
  - Sun path diagram for the site's latitude (SunCalc.js)

**FR-05 — Smart Checklist Generation**
- User selects project type (residential, educational, public space, etc.)
- User selects climate zone (arid, semi-arid, Mediterranean, etc.)
- System generates a field analysis checklist tailored to these inputs
- Checklist items can be manually added, removed, or reordered

---

### 6.3 Phase 2 — Field Documentation

**FR-06 — GPS Path Tracking**
- App records analyst's movement path as a polyline on the site map in real time
- Path is time-stamped at configurable intervals (every 5 / 10 / 30 seconds)
- Tracking can be paused and resumed

**FR-07 — Geotagged Photography**
- App opens device camera; photo capture is handled natively
- Each photo is stamped with:
  - GPS coordinates at moment of capture (verified, not estimated)
  - Compass bearing (device orientation)
  - Timestamp
  - Elevation (if available)
- Photos appear as pins on the site map at their exact capture location
- User can add a label/category to each photo (e.g., "View North," "Façade defect," "Vegetation")

**FR-08 — Geotagged Notes**
- Text note: pinned to current GPS location; user types on device keyboard
- Voice note: recorded and pinned to current GPS location; optionally auto-transcribed
- Notes are linked to checklist items when applicable

**FR-09 — Live Environmental Indicators (HUD)**
- Persistent on-screen heads-up display during field session:
  - Current sun azimuth and altitude (SunCalc.js — live, recalculates every minute)
  - Current wind direction and speed (Open-Meteo real-time)
  - Device compass heading
  - Estimated terrain slope at current position (from terrain data)

**FR-10 — Zone Annotation**
- User draws named zones on the site map during the visit (e.g., "noisy zone," "shaded area," "pedestrian flow")
- Notes and photos can be associated with a zone

---

### 6.4 Phase 3 — Post-Visit Report

**FR-11 — Interactive Analysis Map**
- Full-site map showing:
  - GPS path of analyst
  - All photo pins (tappable to view)
  - All note pins (tappable to read)
  - All drawn zones
  - Site boundary

**FR-12 — Generated Analytical Diagrams**
- Sun path diagram for the site with solstice/equinox overlays
- Wind rose diagram from historical climate data
- Terrain cross-section along a user-selected axis
- Photo location map (overview of all photo pins)

**FR-13 — PDF Report Export**
- Single-click PDF generation containing:
  - Project metadata (name, date, site area)
  - Analysis map screenshot
  - All generated diagrams
  - Ordered photo gallery with location stamps
  - All text notes organized by zone
  - Checklist completion status
- Report is formatted for A4 printing and academic/professional presentation

**FR-14 — GeoJSON Export** *(Phase 2)*
- Export all site data as GeoJSON for import into QGIS, AutoCAD, Rhino, etc.

---

## 7. Multilingual Requirements

**FR-15 — Language Selection**
- User selects UI language on first launch: العربية / Français / English
- Language can be changed at any time from settings
- Entire UI, labels, generated checklists, and report text adapt to selected language
- Arabic layout uses full RTL rendering
- All three languages must be pixel-perfect — no machine-translated placeholder text in MVP

---

## 8. Technical Architecture

### 8.1 Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | React (PWA) + React Native (mobile) | PWA for fast dev; React Native for camera + GPS access |
| Maps | Mapbox GL JS + OpenStreetMap | Rich vector maps, terrain support, free tier sufficient for MVP |
| Sun Calculations | SunCalc.js | Open source, scientifically accurate, runs client-side |
| Climate/Weather | Open-Meteo API | Free, no API key needed, historical + real-time |
| Terrain | Mapbox Terrain-DEM | Elevation data for slope calculation and cross-sections |
| Geotagging | Web Geolocation API + EXIF.js | Native geolocation; EXIF injection on photo capture |
| Backend / Storage | Supabase | Auth, database, file storage — aligns with existing stack |
| i18n | i18next | Mature library, RTL support, JSON translation files |
| PDF Generation | react-pdf / jsPDF | Client-side PDF, no server round-trip needed |
| State Management | Zustand | Lightweight, suits field-use offline-first patterns |

### 8.2 Data Model (Simplified)

```
Project
  ├── id, name, created_at, updated_at
  ├── site_boundary: GeoJSON Polygon
  ├── climate_zone, project_type
  ├── checklist: ChecklistItem[]
  └── visits: Visit[]

Visit
  ├── id, project_id, date, duration
  ├── gps_track: GeoJSON LineString (timestamped)
  ├── photos: Photo[]
  ├── notes: Note[]
  └── zones: Zone[]

Photo
  ├── id, visit_id, file_url
  ├── coordinates: {lat, lng}
  ├── bearing, elevation, timestamp
  └── label, checklist_item_id?

Note
  ├── id, visit_id, type: text | voice
  ├── content: string, audio_url?
  ├── coordinates: {lat, lng}, timestamp
  └── zone_id?, checklist_item_id?

Zone
  ├── id, visit_id, name, color
  └── boundary: GeoJSON Polygon
```

### 8.3 File Structure (Multi-file React Project)

```
siteiq/
├── src/
│   ├── app/                    # Routing (Next.js App Router)
│   ├── components/
│   │   ├── map/                # MapboxMap, ZoneDrawer, PinLayer, HUD
│   │   ├── camera/             # CameraCapture, GeotagWriter
│   │   ├── reports/            # SunDiagram, WindRose, TerrainSection, PDFExport
│   │   ├── projects/           # ProjectCard, ProjectList, ProjectForm
│   │   └── ui/                 # Shared design system components
│   ├── hooks/                  # useGPS, useSunCalc, useWeather, useCamera
│   ├── lib/                    # API clients (Mapbox, Open-Meteo, Supabase)
│   ├── store/                  # Zustand stores (project, visit, session)
│   ├── i18n/                   # ar.json, fr.json, en.json
│   └── types/                  # TypeScript interfaces
├── public/
└── supabase/                   # Migrations, RLS policies
```

---

## 9. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Offline capability | Core field features (GPS tracking, camera, note-taking) must work without internet connection; sync when reconnected |
| Performance | Map must render smoothly at 60fps on mid-range Android/iOS devices |
| Battery | GPS polling optimized to not drain battery within a 2-hour site visit |
| Privacy | GPS data and photos stored only in user's own Supabase bucket; no third-party analytics |
| Accuracy | GPS geotag error must be disclosed to user (show ±X meters from device API) |
| Security | All API keys server-side or env-variable protected; Supabase RLS enforced |

---

## 10. Competitive Differentiation

| Feature | SiteIQ | Autodesk Forma | Polycam | siteanalysis.ai |
|---------|--------|---------------|---------|----------------|
| Guided field workflow | ✅ | ❌ | ❌ | ❌ |
| GPS path tracking during visit | ✅ | ❌ | ❌ | ❌ |
| Camera-native geotagged photos | ✅ | ❌ | ✅ (LiDAR) | ❌ |
| Live sun/wind HUD | ✅ | Partial | ❌ | ❌ |
| Project management workspace | ✅ | ✅ | ✅ | ❌ |
| Arabic / RTL support | ✅ | ❌ | ❌ | ❌ |
| Free / open APIs | ✅ | ❌ (paid) | ❌ (paid) | ❌ (paid) |
| Designed for students | ✅ | ❌ | ❌ | ❌ |

**Core differentiation: SiteIQ is the only tool designed around the field workflow itself, not just the data output.**

---

## 11. Development Phases

### Phase 1 — Foundation (Weeks 1–3)
- Project workspace CRUD (Supabase)
- Multilingual skeleton (i18next, RTL)
- Mapbox map integration + site boundary drawing
- Auto-fetch: Open-Meteo climate, SunCalc sun path

### Phase 2 — Field Core (Weeks 4–6)
- GPS path tracking (background geolocation)
- Camera capture + EXIF geotag injection
- Text and voice note pinning
- Zone drawing on map
- Live HUD (sun, wind, compass, slope)

### Phase 3 — Reports (Weeks 7–9)
- Interactive post-visit map with all pins
- Sun path diagram, wind rose, terrain section generators
- PDF report export (A4, print-ready)
- Checklist completion view

### Phase 4 — Polish (Weeks 10–12)
- Offline mode (service worker + IndexedDB queue)
- Project sharing / export
- Performance optimization
- Beta testing with real architecture students

---

## 12. Open Questions

| # | Question | Owner | Due |
|---|----------|-------|-----|
| Q1 | Do we target React PWA first or React Native from the start? | Team | Sprint 0 |
| Q2 | Which Supabase storage bucket structure for photos? | Moumen | Sprint 1 |
| Q3 | Should voice notes be auto-transcribed (Whisper API) or stored as audio only? | Zineb | Sprint 2 |
| Q4 | What is the Algerian regulatory data source for zoning info (Phase 2)? | Zineb | Phase 2 |
| Q5 | Do we need user authentication (Supabase Auth) or local-only storage for MVP? | Team | Sprint 0 |

---

*Document is a living artifact. All decisions made after this version should be logged in the changelog below.*

## Changelog
| Version | Date | Author | Change |
|---------|------|--------|--------|
| 1.0 | March 2026 | Zineb / Moumen | Initial PRD |