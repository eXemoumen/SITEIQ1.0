// Re-export all storage utilities from the canonical implementation.
// Pages import from "../utils/storage.js" so this file bridges that path.
export {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addNote,
  addPhoto,
} from '../hooksj/storage.js'
