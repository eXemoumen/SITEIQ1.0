import { useState } from 'react'
import { LangProvider } from './context/LangContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import Splash from './pages/Splash.jsx'
import Projects from './pages/Projects.jsx'
import Setup from './pages/Setup.jsx'
import Analysis from './pages/Analysis.jsx'
import Report from './pages/Report.jsx'

export default function App() {
  const [page, setPage] = useState('splash')
  const [projectId, setProjectId] = useState(null)

  const goTo = (p) => setPage(p)

  const openProject = (id) => {
    setProjectId(id)
    goTo('analysis')
  }

  const createProject = (id) => {
    setProjectId(id)
    goTo('analysis')
  }

  return (
    <LangProvider>
      <ToastProvider>
        <div className="app-root">
          {page === 'splash'   && <Splash onStart={() => goTo('projects')} />}
          {page === 'projects' && (
            <Projects
              onNewProject={() => goTo('setup')}
              onOpenProject={openProject}
            />
          )}
          {page === 'setup'    && (
            <Setup
              onBack={() => goTo('projects')}
              onCreate={createProject}
            />
          )}
          {page === 'analysis' && projectId && (
            <Analysis
              projectId={projectId}
              onBack={() => goTo('projects')}
              onReport={() => goTo('report')}
            />
          )}
          {page === 'report'   && projectId && (
            <Report
              projectId={projectId}
              onBack={() => goTo('analysis')}
            />
          )}
        </div>
      </ToastProvider>
    </LangProvider>
  )
}
