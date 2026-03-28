import {
  boundaryFromGeoJSONPolygon,
  boundaryToGeoJSONPolygon,
} from '../utils/geo.js'
import {
  generateChecklist,
  getLocalizedClimate,
  getLocalizedProjectType,
  migrateChecklistDone,
  normalizeChecklistItems,
  resolveClimateKey,
  resolveProjectLanguage,
  resolveTypeKey,
} from '../utils/checklistEngine.js'

const KEY = 'siteiq_projects'
const EMPTY_STATS = { photos: 0, notes: 0, issues: 0 }

function loadRaw() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function saveRaw(projects) {
  localStorage.setItem(KEY, JSON.stringify(projects))
}

function nowIso() {
  return new Date().toISOString()
}

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function normalizeCoords(coords) {
  const lat = Number(coords?.lat)
  const lng = Number(coords?.lng)
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null
  return {
    lat,
    lng,
    accuracy:
      coords?.accuracy == null || Number.isNaN(Number(coords.accuracy))
        ? null
        : Number(coords.accuracy),
  }
}

function normalizePoint(point) {
  const coords = normalizeCoords(point)
  if (!coords) return null
  return {
    ...coords,
    timestamp: point?.timestamp || nowIso(),
  }
}

function normalizeZone(rawZone, index = 0) {
  const zone = rawZone || {}
  const boundary = (Array.isArray(zone.boundary) ? zone.boundary : [])
    .map((point) => normalizeCoords(point))
    .filter(Boolean)

  return {
    id: zone.id || makeId('zone'),
    name: zone.name || `Zone ${index + 1}`,
    color: zone.color || '#2D5A3D',
    boundary,
    createdAt: zone.createdAt || nowIso(),
  }
}

function isPhotoType(type = '') {
  const value = String(type)
  return value.includes('📸') || value.includes('[PHOTO]')
}

function isIssueType(type = '') {
  return String(type).includes('⚠')
}

function computeVisitStats(visit) {
  const notes = Array.isArray(visit?.notes) ? visit.notes : []
  const photos = Array.isArray(visit?.photos) ? visit.photos : []
  return {
    photos: photos.length,
    notes: notes.filter((note) => !isPhotoType(note.type)).length,
    issues: notes.filter((note) => isIssueType(note.type)).length,
  }
}

function computeProjectStats(visits) {
  return (Array.isArray(visits) ? visits : []).reduce(
    (acc, visit) => {
      const stats = computeVisitStats(visit)
      return {
        photos: acc.photos + stats.photos,
        notes: acc.notes + stats.notes,
        issues: acc.issues + stats.issues,
      }
    },
    { ...EMPTY_STATS },
  )
}

function normalizeBoundary(boundary) {
  const points = boundaryFromGeoJSONPolygon(boundary)
  if (points.length < 3) return null
  return boundaryToGeoJSONPolygon(points)
}

function normalizeVisit(rawVisit, index = 0) {
  const visit = rawVisit || {}

  const notes = (Array.isArray(visit.notes) ? visit.notes : []).map((note) => ({
    id: note?.id || makeId('note'),
    type: note?.type || '📝',
    text: note?.text || '',
    coords: normalizeCoords(note?.coords),
    timestamp: note?.timestamp || nowIso(),
    photoId: note?.photoId || null,
    audioUrl: note?.audioUrl || null,
    durationSec:
      note?.durationSec == null || Number.isNaN(Number(note.durationSec))
        ? null
        : Number(note.durationSec),
    zoneId: note?.zoneId || null,
  }))

  const photos = (Array.isArray(visit.photos) ? visit.photos : []).map((photo) => ({
    id: photo?.id || makeId('photo'),
    dataUrl: photo?.dataUrl || '',
    coords: normalizeCoords(photo?.coords),
    timestamp: photo?.timestamp || nowIso(),
    bearing:
      photo?.bearing == null || Number.isNaN(Number(photo.bearing))
        ? null
        : Number(photo.bearing),
    elevation:
      photo?.elevation == null || Number.isNaN(Number(photo.elevation))
        ? null
        : Number(photo.elevation),
    label: photo?.label || '',
    zoneId: photo?.zoneId || null,
  }))

  const pathPoints = (Array.isArray(visit.pathPoints) ? visit.pathPoints : [])
    .map(normalizePoint)
    .filter(Boolean)

  const normalized = {
    id: visit.id || makeId('visit'),
    name: visit.name || `Visit ${index + 1}`,
    startAt: visit.startAt || visit.date || nowIso(),
    endAt: visit.endAt || null,
    pathPoints,
    notes,
    photos,
    zones: (Array.isArray(visit.zones) ? visit.zones : []).map((zone, zoneIndex) =>
      normalizeZone(zone, zoneIndex),
    ),
  }

  return {
    ...normalized,
    stats: computeVisitStats(normalized),
  }
}

function legacyVisitFromProject(project) {
  const hasLegacyData =
    (Array.isArray(project?.notes) && project.notes.length > 0) ||
    (Array.isArray(project?.photos) && project.photos.length > 0) ||
    (Array.isArray(project?.pathPoints) && project.pathPoints.length > 0)

  if (!hasLegacyData) return null

  return normalizeVisit(
    {
      id: makeId('visit'),
      name: 'Visit 1',
      startAt: project.createdAt || nowIso(),
      notes: project.notes || [],
      photos: project.photos || [],
      pathPoints: project.pathPoints || [],
      zones: project.zones || [],
    },
    0,
  )
}

function normalizeProject(rawProject) {
  const project = rawProject || {}
  const language = resolveProjectLanguage(project)
  const typeKey = resolveTypeKey(project)
  const climateKey = resolveClimateKey(project)

  let visits = Array.isArray(project.visits)
    ? project.visits.map((visit, index) => normalizeVisit(visit, index))
    : []

  const legacyVisit = legacyVisitFromProject(project)
  if (!visits.length && legacyVisit) visits = [legacyVisit]

  const activeVisitId = visits.some((visit) => visit.id === project.activeVisitId)
    ? project.activeVisitId
    : visits.length
      ? visits[visits.length - 1].id
      : null

  const activeVisit = visits.find((visit) => visit.id === activeVisitId) || null
  const generatedChecklist = generateChecklist({
    lang: language,
    typeKey,
    climateKey,
  })
  const checklistItems =
    Array.isArray(project.checklistItems) && project.checklistItems.length
      ? normalizeChecklistItems(project.checklistItems, language)
      : generatedChecklist
  const checklistDone = migrateChecklistDone(project.checklistDone, checklistItems)

  const normalized = {
    id: project.id || makeId('proj'),
    name: project.name || 'Untitled',
    language,
    typeKey,
    climateKey,
    type: project.type || getLocalizedProjectType({ typeKey }, language),
    climate: project.climate || getLocalizedClimate({ climateKey }, language),
    coords: project.coords || '',
    area: project.area || '',
    description: project.description || '',
    createdAt: project.createdAt || nowIso(),
    updatedAt: project.updatedAt || nowIso(),
    siteBoundary: normalizeBoundary(project.siteBoundary),
    boundaryMetrics: {
      areaM2:
        project?.boundaryMetrics?.areaM2 == null ||
        Number.isNaN(Number(project.boundaryMetrics.areaM2))
          ? 0
          : Number(project.boundaryMetrics.areaM2),
      perimeterM:
        project?.boundaryMetrics?.perimeterM == null ||
        Number.isNaN(Number(project.boundaryMetrics.perimeterM))
          ? 0
          : Number(project.boundaryMetrics.perimeterM),
    },
    checklistItems,
    checklistDone,
    visits,
    activeVisitId,
  }

  return {
    ...normalized,
    // Compatibility fields consumed by existing pages.
    notes: activeVisit?.notes || [],
    photos: activeVisit?.photos || [],
    pathPoints: activeVisit?.pathPoints || [],
    zones: activeVisit?.zones || [],
    stats: computeProjectStats(visits),
  }
}

function loadNormalized() {
  return loadRaw().map(normalizeProject)
}

function saveNormalized(projects) {
  saveRaw(projects.map(normalizeProject))
}

function withProject(projectId, updater) {
  const projects = loadNormalized()
  const index = projects.findIndex((project) => project.id === projectId)
  if (index === -1) return null

  const next = updater(projects[index])
  if (!next) return null

  projects[index] = normalizeProject({
    ...next,
    updatedAt: nowIso(),
  })
  saveNormalized(projects)
  return projects[index]
}

function resolveVisitId(project, requestedVisitId) {
  if (!project.visits.length) return null
  if (requestedVisitId && project.visits.some((visit) => visit.id === requestedVisitId)) {
    return requestedVisitId
  }
  if (project.activeVisitId && project.visits.some((visit) => visit.id === project.activeVisitId)) {
    return project.activeVisitId
  }
  return project.visits[project.visits.length - 1].id
}

function ensureVisit(project) {
  if (project.visits.length) return project
  const firstVisit = normalizeVisit({ name: 'Visit 1', startAt: nowIso() }, 0)
  return {
    ...project,
    visits: [firstVisit],
    activeVisitId: firstVisit.id,
  }
}

export function getProjects() {
  return loadNormalized().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )
}

export function getProject(id) {
  return loadNormalized().find((project) => project.id === id) || null
}

export function createProject(data = {}) {
  const now = nowIso()
  const language = resolveProjectLanguage(data)
  const typeKey = resolveTypeKey(data)
  const climateKey = resolveClimateKey(data)
  const checklistItems =
    Array.isArray(data.checklistItems) && data.checklistItems.length
      ? normalizeChecklistItems(data.checklistItems, language)
      : generateChecklist({ lang: language, typeKey, climateKey })
  const checklistDone = migrateChecklistDone(data.checklistDone, checklistItems)

  const firstVisit = normalizeVisit(
    {
      name: data.firstVisitName || 'Visit 1',
      startAt: now,
    },
    0,
  )

  const project = normalizeProject({
    id: makeId('proj'),
    name: data.name || 'Untitled',
    language,
    typeKey,
    climateKey,
    type: data.type || getLocalizedProjectType({ typeKey }, language),
    climate: data.climate || getLocalizedClimate({ climateKey }, language),
    coords: data.coords || '',
    area: data.area || '',
    description: data.description || '',
    createdAt: now,
    updatedAt: now,
    siteBoundary: data.siteBoundary || null,
    boundaryMetrics: data.boundaryMetrics || null,
    checklistItems,
    checklistDone,
    visits: [firstVisit],
    activeVisitId: firstVisit.id,
  })

  saveNormalized([project, ...loadNormalized()])
  return project
}

export function updateProject(id, updates = {}) {
  return withProject(id, (project) => ({
    ...project,
    ...updates,
  }))
}

export function deleteProject(id) {
  saveNormalized(loadNormalized().filter((project) => project.id !== id))
}

export function createVisit(projectId, visitData = {}) {
  return withProject(projectId, (project) => {
    const index = project.visits.length
    const newVisit = normalizeVisit(
      {
        name: visitData.name || `Visit ${index + 1}`,
        startAt: visitData.startAt || nowIso(),
      },
      index,
    )
    return {
      ...project,
      visits: [...project.visits, newVisit],
      activeVisitId: newVisit.id,
    }
  })
}

export function setActiveVisit(projectId, visitId) {
  return withProject(projectId, (project) => {
    if (!project.visits.some((visit) => visit.id === visitId)) return project
    return {
      ...project,
      activeVisitId: visitId,
    }
  })
}

export function updateVisit(projectId, visitId, updates = {}) {
  return withProject(projectId, (project) => {
    const hydrated = ensureVisit(project)
    const targetVisitId = resolveVisitId(hydrated, visitId)
    if (!targetVisitId) return hydrated

    const visits = hydrated.visits.map((visit, index) =>
      visit.id === targetVisitId
        ? normalizeVisit({ ...visit, ...updates }, index)
        : normalizeVisit(visit, index),
    )

    return {
      ...hydrated,
      visits,
      activeVisitId: targetVisitId,
    }
  })
}

export function addPathPoint(projectId, visitId, point) {
  return withProject(projectId, (project) => {
    const hydrated = ensureVisit(project)
    const targetVisitId = resolveVisitId(hydrated, visitId)
    if (!targetVisitId) return hydrated

    const normalizedPoint = normalizePoint(point)
    if (!normalizedPoint) return hydrated

    const visits = hydrated.visits.map((visit, index) => {
      if (visit.id !== targetVisitId) return normalizeVisit(visit, index)
      return normalizeVisit(
        {
          ...visit,
          pathPoints: [...visit.pathPoints, normalizedPoint],
        },
        index,
      )
    })

    return {
      ...hydrated,
      visits,
      activeVisitId: targetVisitId,
    }
  })
}

export function addNote(projectId, note, visitId = null) {
  return withProject(projectId, (project) => {
    const hydrated = ensureVisit(project)
    const targetVisitId = resolveVisitId(hydrated, visitId)
    if (!targetVisitId) return hydrated

    const nextNote = {
      id: makeId('note'),
      type: note?.type || '📝',
      text: note?.text || '',
      coords: normalizeCoords(note?.coords),
      timestamp: nowIso(),
      photoId: note?.photoId || null,
      audioUrl: note?.audioUrl || null,
      durationSec:
        note?.durationSec == null || Number.isNaN(Number(note.durationSec))
          ? null
          : Number(note.durationSec),
      zoneId: note?.zoneId || null,
    }

    const visits = hydrated.visits.map((visit, index) => {
      if (visit.id !== targetVisitId) return normalizeVisit(visit, index)
      return normalizeVisit(
        {
          ...visit,
          notes: [nextNote, ...visit.notes],
        },
        index,
      )
    })

    return {
      ...hydrated,
      visits,
      activeVisitId: targetVisitId,
    }
  })
}

export function addPhoto(projectId, photoData, visitId = null) {
  return withProject(projectId, (project) => {
    const hydrated = ensureVisit(project)
    const targetVisitId = resolveVisitId(hydrated, visitId)
    if (!targetVisitId) return hydrated

    if (!photoData?.dataUrl) return hydrated

    const photo = {
      id: makeId('photo'),
      dataUrl: photoData.dataUrl,
      coords: normalizeCoords(photoData.coords),
      timestamp: nowIso(),
      bearing:
        photoData?.bearing == null || Number.isNaN(Number(photoData.bearing))
          ? null
          : Number(photoData.bearing),
      elevation:
        photoData?.elevation == null || Number.isNaN(Number(photoData.elevation))
          ? null
          : Number(photoData.elevation),
      label: photoData?.label || '',
      zoneId: photoData?.zoneId || null,
    }

    const photoNote = {
      id: makeId('note'),
      type: '📸',
      text: (() => {
        const locationText = photo.coords
          ? `${photo.coords.lat.toFixed(5)}N, ${photo.coords.lng.toFixed(5)}E`
          : 'no GPS'
        const metaParts = []
        if (photo.label) metaParts.push(photo.label)
        if (photo.bearing != null) metaParts.push(`bearing ${Math.round(photo.bearing)}deg`)
        if (photo.elevation != null) metaParts.push(`elev ${Math.round(photo.elevation)}m`)
        return `[PHOTO] ${locationText}${metaParts.length ? ` | ${metaParts.join(', ')}` : ''}`
      })(),
      coords: photo.coords,
      photoId: photo.id,
      timestamp: photo.timestamp,
    }

    const visits = hydrated.visits.map((visit, index) => {
      if (visit.id !== targetVisitId) return normalizeVisit(visit, index)
      return normalizeVisit(
        {
          ...visit,
          photos: [photo, ...visit.photos],
          notes: [photoNote, ...visit.notes],
        },
        index,
      )
    })

    return {
      ...hydrated,
      visits,
      activeVisitId: targetVisitId,
    }
  })
}
