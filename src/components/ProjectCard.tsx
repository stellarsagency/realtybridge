import { useNavigate } from 'react-router-dom'
import { MapPin, Bookmark, ArrowUpRight } from 'lucide-react'
import { useStore } from '../store'
import type { Project } from '../types'
import { money, pct, statusLabel } from '../lib'
import { Badge, StatusBadge } from './UI'

export function ProjectCard({ project, showSave = true }: { project: Project; showSave?: boolean }) {
  const { state, session, org, toggleSaved } = useStore()
  const navigate = useNavigate()
  const dev = org(project.devId)
  const saved = session ? (state.saved[session.orgId] || []).includes(project.id) : false

  return (
    <article className="project-card" onClick={() => navigate(session ? `/broker/projects/${project.id}` : '/login')}>
      <div className="proj-media">
        <img src={project.images[0]} alt={project.name} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0' }} />
        <div className="proj-top">
          <span className="badge proj-status">{statusLabel(project.status)}</span>
          <span className="commission-tag">{pct(project.commission)} commission</span>
        </div>
        <div className="proj-loc"><MapPin size={12} /> {project.area}, Dubai</div>
        {showSave && session?.role === 'broker' && (
          <button
            className={`proj-save ${saved ? 'on' : ''}`}
            onClick={(e) => { e.stopPropagation(); toggleSaved(project.id) }}
            aria-label="Save project"
          >
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
      <div className="proj-body">
        <div className="row between" style={{ marginBottom: 4 }}>
          <span className="xs muted" style={{ fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>{project.type}</span>
          <span className="xs faint">{project.handover}</span>
        </div>
        <h3 className="proj-name">{project.name}</h3>
        <div className="proj-dev">
          <span>{dev?.name}</span>
          {dev?.verified && <Badge tone="ok">Verified</Badge>}
        </div>
        <div className="proj-foot">
          <div className="proj-price">
            <span>From</span>
            {money(project.priceFrom, project.currency, true)}
          </div>
          <div className="proj-meta">{project.beds} · {project.sizeFrom.toLocaleString()} sq ft</div>
        </div>
      </div>
    </article>
  )
}

export function MiniProject({ project }: { project: Project }) {
  const { org } = useStore()
  const navigate = useNavigate()
  const dev = org(project.devId)
  return (
    <div className="row" style={{ gap: 12, padding: '11px 0', borderBottom: '1px solid #eee7d9', cursor: 'pointer' }} onClick={() => navigate(`/developer/projects/${project.id}`)}>
      <div style={{ width: 52, height: 52, borderRadius: 9, overflow: 'hidden', flex: 'none', background: 'var(--paper-deep)' }}>
        <img src={project.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0' }} />
      </div>
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="b sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.name}</div>
        <div className="xs muted">{project.area} · {dev?.name}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="mono sm">{pct(project.commission)}</div>
        <StatusBadge status={project.status} />
      </div>
      <ArrowUpRight size={14} style={{ color: 'var(--faint)' }} />
    </div>
  )
}
