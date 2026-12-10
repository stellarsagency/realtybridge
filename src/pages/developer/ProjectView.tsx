import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Check, Download, Eye, FileText, MapPin, Pause,
  Pencil, Play, Users, X,
} from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Empty, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, money, pct } from '../../lib'

export function DeveloperProjectView() {
  const { id } = useParams()
  const { state, session, org, respond, setProjectStatus } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('all')
  const project = state.projects.find((p) => p.id === id)
  if (!project) return <div className="page"><Empty title="Project not found" /></div>

  const apps = state.applications.filter((a) => a.projectId === project.id)
  const rows = apps.filter((a) => tab === 'all' || a.status === tab)
  const dev = org(project.devId)

  return (
    <div className="page">
      <div className="row between" style={{ marginBottom: 16 }}>
        <button className="btn btn-sm btn-ghost" onClick={() => navigate('/developer/projects')}><ArrowLeft size={14} /> All projects</button>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-sm" onClick={() => navigate(`/kit/${project.id}`)}><Download size={13} /> Marketing kit</button>
          <button className="btn btn-sm" onClick={() => navigate(`/developer/projects/${project.id}/edit`)}><Pencil size={13} /> Edit</button>
          {project.status === 'live' ? (
            <button className="btn btn-sm" onClick={() => { setProjectStatus(project.id, 'paused'); push('Project paused.') }}><Pause size={13} /> Pause</button>
          ) : (
            <button className="btn btn-sm" onClick={() => { setProjectStatus(project.id, 'live'); push('Project is live.') }}><Play size={13} /> Publish</button>
          )}
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <div className="gallery" style={{ height: 300, gridTemplateColumns: '2fr 1fr' }}>
            <div className="g-main"><img src={project.images[0]} alt={project.name} /></div>
            <div className="g-side"><img src={project.images[1] || project.images[0]} alt="" /></div>
          </div>
          <div className="row wrap" style={{ gap: 7, marginTop: 18 }}>
            <StatusBadge status={project.status} />
            <Badge tone="gold">{pct(project.commission)} commission</Badge>
            <Badge tone="info">{project.type}</Badge>
            <span className="xs faint">Listed {ago(project.createdAt)} · {project.applications} requests</span>
          </div>
          <h1 className="detail-title" style={{ marginTop: 10 }}>{project.name}</h1>
          <div className="detail-sub row" style={{ gap: 6 }}><MapPin size={14} /> {project.area}, {project.city}</div>

          <div className="spec-row" style={{ marginTop: 18 }}>
            <div className="spec-cell"><div className="k">From</div><div className="v">{money(project.priceFrom, 'PKR', true)}</div></div>
            <div className="spec-cell"><div className="k">Commission</div><div className="v">{pct(project.commission)}</div></div>
            <div className="spec-cell"><div className="k">Views</div><div className="v">{project.views.toLocaleString()}</div></div>
            <div className="spec-cell"><div className="k">Requests</div><div className="v">{project.applications}</div></div>
          </div>

          <p className="sm muted" style={{ marginTop: 18, lineHeight: 1.75 }}>{project.desc}</p>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <div><h3>Broker interest</h3><div className="sub">Accepting confirms the commission in writing</div></div>
              <Badge tone="warn">{apps.filter((a) => a.status === 'requested').length} pending</Badge>
            </div>
            <div className="panel-body" style={{ paddingBottom: 0 }}>
              <Tabs value={tab} onChange={setTab} items={[
                { key: 'all', label: 'All', count: apps.length },
                { key: 'requested', label: 'Requested', count: apps.filter((a) => a.status === 'requested').length },
                { key: 'accepted', label: 'Accepted', count: apps.filter((a) => a.status === 'accepted').length },
                { key: 'declined', label: 'Declined', count: apps.filter((a) => a.status === 'declined').length },
              ]} />
            </div>
            <div style={{ padding: 14 }}>
              {rows.length === 0 && <Empty icon={<Users size={20} />} title="No requests here" text="Brokers who apply to this project appear here." />}
              {rows.map((app) => {
                const broker = org(app.brokerId)
                return (
                  <div key={app.id} className="panel" style={{ marginBottom: 8, boxShadow: 'none' }}>
                    <div className="panel-body" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <Avatar name={broker?.name || ''} hue={broker?.hue || 0} />
                      <div className="grow" style={{ minWidth: 200 }}>
                        <div className="row wrap" style={{ gap: 7 }}>
                          <b className="sm">{broker?.name}</b>
                          <StatusBadge status={app.status} />
                          <span className="xs faint">{ago(app.at)}</span>
                        </div>
                        <div className="xs muted" style={{ marginTop: 2 }}>★ {broker?.rating.toFixed(1)} · {broker?.dealsClosed} deals · {broker?.city} · {broker?.size} {broker?.kind === 'company' ? 'agents' : 'agent'}</div>
                        <div className="sm muted" style={{ marginTop: 6, maxWidth: 560 }}>“{app.message}”</div>
                      </div>
                      <div className="col" style={{ gap: 6, minWidth: 130 }}>
                        {app.status === 'requested' ? (
                          <>
                            <button className="btn btn-sm" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { respond(app.id, true); push('Accepted — terms confirmed in writing.') }}><Check size={12} /> Accept</button>
                            <button className="btn btn-sm" onClick={() => { respond(app.id, false); push('Request declined.') }}><X size={12} /> Decline</button>
                          </>
                        ) : (
                          <button className="btn btn-sm" onClick={() => navigate('/developer/messages')}>Message</button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <aside className="sticky-card">
          <div className="commission-box">
            <div className="k">Commission you pay</div>
            <div className="big">{pct(project.commission).replace('%', '')}<span>%</span></div>
            <div className="xs" style={{ color: '#a8a294', marginTop: 4 }}>on the final sale value, on completion</div>
            <div className="est"><span>On entry price</span><b>{money(project.priceFrom * project.commission / 100, 'PKR')}</b></div>
          </div>
          <div className="panel" style={{ marginTop: 14 }}>
            <div className="panel-head"><h3>Documents</h3></div>
            <div className="panel-body">
              {[[project.brochure, 'Project brochure'], [project.floorPlans, 'Floor plans'], [`payment-plan-${project.id}.pdf`, 'Payment plan']].map(([f, l]) => (
                <div key={f} className="doc-row">
                  <div className="doc-ic"><FileText size={14} /></div>
                  <div className="grow"><div className="b sm">{l}</div><div className="xs muted">{f}</div></div>
                  <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => navigate(`/kit/${project.id}`)}><Download size={13} /></button>
                </div>
              ))}
            </div>
          </div>
          <div className="inline-note" style={{ marginTop: 12 }}><Calendar size={14} /> {project.stage} · handover {project.handover}</div>
          <div className="panel" style={{ marginTop: 12 }}>
            <div className="panel-body">
              <div className="row" style={{ gap: 10 }}>
                <Avatar name={dev?.name || ''} hue={dev?.hue || 0} size="sm" />
                <div><div className="b sm">{dev?.name}</div><div className="xs muted">★ {dev?.rating.toFixed(1)} · {dev?.ratingCount} reviews</div></div>
              </div>
              <div className="grid2" style={{ marginTop: 10 }}>
                <div className="kpi"><div className="k">Brokers reached</div><div className="v" style={{ fontSize: 16 }}>{apps.length}</div></div>
                <div className="kpi"><div className="k">Views</div><div className="v" style={{ fontSize: 16 }}>{project.views}</div></div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
