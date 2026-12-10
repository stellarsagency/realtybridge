import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Inbox, MessageSquare, Users, X } from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Empty, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, money, pct } from '../../lib'

export function DeveloperRequests() {
  const { state, session, org, respond, startThread } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('requested')

  const projects = useMemo(() => state.projects.filter((p) => p.devId === session?.orgId), [state.projects, session?.orgId])
  const apps = state.applications.filter((a) => projects.some((p) => p.id === a.projectId))
  const counts = {
    requested: apps.filter((a) => a.status === 'requested').length,
    accepted: apps.filter((a) => a.status === 'accepted').length,
    declined: apps.filter((a) => a.status === 'declined').length,
  }
  const rows = apps.filter((a) => a.status === tab)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Developer workspace · commission requests</div>
          <h1>Broker requests.</h1>
          <div className="sub">Accepting a request confirms the published commission in writing and opens a secure channel.</div>
        </div>
        <div className="actions">
          <Badge tone="warn">{counts.requested} awaiting response</Badge>
        </div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs value={tab} onChange={setTab} items={[
            { key: 'requested', label: 'Needs response', count: counts.requested },
            { key: 'accepted', label: 'Accepted', count: counts.accepted },
            { key: 'declined', label: 'Declined', count: counts.declined },
          ]} />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<Inbox size={20} />} title={tab === 'requested' ? 'No pending requests' : 'Nothing here yet'} text="Broker applications will appear as soon as they are submitted." />}
          {rows.map((app) => {
            const broker = org(app.brokerId)
            const project = projects.find((p) => p.id === app.projectId)
            if (!project) return null
            return (
              <div key={app.id} className="panel" style={{ marginBottom: 10, boxShadow: 'none' }}>
                <div className="panel-body" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                  <Avatar name={broker?.name || ''} hue={broker?.hue || 0} size="lg" />
                  <div className="grow" style={{ minWidth: 240 }}>
                    <div className="row wrap" style={{ gap: 8 }}>
                      <b style={{ fontSize: 15 }}>{broker?.name}</b>
                      {broker?.kind === 'company' && <Badge tone="info">{broker.size} agents</Badge>}
                      <StatusBadge status={app.status} />
                    </div>
                    <div className="xs muted" style={{ marginTop: 3 }}>
                      ★ {broker?.rating.toFixed(1)} ({broker?.ratingCount}) · {broker?.dealsClosed} closed deals · {broker?.city}, {broker?.country} · responds in {broker?.responseHrs}h
                    </div>
                    <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
                      <span className="badge gold">{pct(project.commission)} commission</span>
                      <span className="badge">{money(project.priceFrom * project.commission / 100, project.currency)} on entry price</span>
                      <span className="badge">{project.name}</span>
                    </div>
                    <div className="sm muted" style={{ marginTop: 9, lineHeight: 1.55, maxWidth: 640 }}>“{app.message}”</div>
                    <div className="xs faint" style={{ marginTop: 6 }}>Requested {ago(app.at)}</div>
                  </div>
                  <div className="col" style={{ gap: 7, minWidth: 160 }}>
                    {app.status === 'requested' ? (
                      <>
                        <button className="btn btn-sm btn-block" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { respond(app.id, true); push('Accepted — commission confirmed in writing.') }}>
                          <Check size={12} /> Accept collaboration
                        </button>
                        <button className="btn btn-sm btn-block" onClick={() => { respond(app.id, false); push('Request declined.') }}>
                          <X size={12} /> Decline
                        </button>
                        <button className="btn btn-sm btn-ghost btn-block" onClick={() => navigate(`/developer/projects/${project.id}`)}>View project</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-block" onClick={() => {
                          const tid = startThread(app.brokerId, project.id)
                          navigate(`/developer/messages?t=${tid}`)
                        }}><MessageSquare size={12} /> Message broker</button>
                        <button className="btn btn-sm btn-ghost btn-block" onClick={() => navigate(`/developer/projects/${project.id}`)}>View project</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-body" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="doc-ic"><Users size={16} /></div>
          <div className="grow"><div className="b sm">Top-rated brokers get priority visibility</div><div className="xs muted" style={{ marginTop: 2 }}>Ratings come from closed collaborations only — never purchased or self-reported.</div></div>
          <button className="btn btn-sm" onClick={() => navigate('/admin/approvals')} style={{ display: 'none' }}>—</button>
          <button className="btn btn-sm" onClick={() => navigate('/developer/projects')}>Manage inventory</button>
        </div>
      </div>
    </div>
  )
}
