import { useNavigate } from 'react-router-dom'
import { Bookmark, Compass } from 'lucide-react'
import { useStore } from '../../store'
import { Empty } from '../../components/UI'
import { ProjectCard } from '../../components/ProjectCard'

export function Saved() {
  const { state, session } = useStore()
  const navigate = useNavigate()
  const ids = session ? state.saved[session.orgId] || [] : []
  const projects = state.projects.filter((p) => ids.includes(p.id))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Broker workspace</div>
          <h1>Saved developments.</h1>
          <div className="sub">Your shortlist for the next client conversation.</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/broker/discover')}><Compass size={15} /> Discover more</button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="panel">
          <Empty
            icon={<Bookmark size={20} />}
            title="Nothing saved yet"
            text="Tap the bookmark on any development to keep it here."
            action={<button className="btn btn-dark btn-sm" onClick={() => navigate('/broker/discover')}>Browse inventory</button>}
          />
        </div>
      ) : (
        <div className="project-grid">
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  )
}
