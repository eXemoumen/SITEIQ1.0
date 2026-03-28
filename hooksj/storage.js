const KEY = 'siteiq_projects'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

function save(projects) {
  localStorage.setItem(KEY, JSON.stringify(projects))
}

export function getProjects() { return load() }

export function getProject(id) {
  return load().find((p) => p.id === id) || null
}

export function createProject(data) {
  const now = new Date().toISOString()
  const project = {
    id: 'proj_' + Date.now(),
    name: data.name || 'Untitled',
    type: data.type || '',
    coords: data.coords || '',
    climate: data.climate || '',
    area: data.area || '',
    description: data.description || '',
    createdAt: now,
    updatedAt: now,
    notes: [],
    photos: [],
    pathPoints: [],
    checklistDone: {},
    stats: { photos: 0, notes: 0, issues: 0 },
  }
  const all = [project, ...load()]
  save(all)
  return project
}

export function updateProject(id, updates) {
  const all = load()
  const idx = all.findIndex((p) => p.id === id)
  if (idx === -1) return null
  all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() }
  save(all)
  return all[idx]
}

export function deleteProject(id) {
  save(load().filter((p) => p.id !== id))
}

export function addNote(projectId, note) {
  const project = getProject(projectId)
  if (!project) return null
  const newNote = {
    id: 'note_' + Date.now(),
    type: note.type || '📝',
    text: note.text || '',
    coords: note.coords || null,
    timestamp: new Date().toISOString(),
  }
  const notes = [newNote, ...(project.notes || [])]
  const stats = {
    photos: notes.filter((n) => n.type.includes('📸')).length,
    notes: notes.filter((n) => !n.type.includes('📸')).length,
    issues: notes.filter((n) => n.type.includes('⚠️')).length,
  }
  return updateProject(projectId, { notes, stats })
}

export function addPhoto(projectId, photoData) {
  const project = getProject(projectId)
  if (!project) return null
  const photo = {
    id: 'photo_' + Date.now(),
    dataUrl: photoData.dataUrl,
    coords: photoData.coords || null,
    timestamp: new Date().toISOString(),
  }
  const photos = [photo, ...(project.photos || [])]
  // Also add a note entry for the photo
  const photoNote = {
    id: 'note_' + Date.now(),
    type: '📸',
    text: `[Photo — ${photo.coords ? `${photo.coords.lat?.toFixed(5)}°N, ${photo.coords.lng?.toFixed(5)}°E` : 'no GPS'}]`,
    coords: photo.coords,
    photoId: photo.id,
    timestamp: photo.timestamp,
  }
  const notes = [photoNote, ...(project.notes || [])]
  const stats = {
    photos: photos.length,
    notes: notes.filter((n) => !n.type.includes('📸')).length,
    issues: notes.filter((n) => n.type.includes('⚠️')).length,
  }
  return updateProject(projectId, { photos, notes, stats })
}
