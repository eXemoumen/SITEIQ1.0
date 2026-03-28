// Re-export all storage utilities from the canonical implementation.
// Pages import from "../utils/storage.js" so this file bridges that path.
export {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  createVisit,
  setActiveVisit,
  updateVisit,
  addPathPoint,
  addNote,
  addPhoto,
} from '../hooksj/storage.js'
