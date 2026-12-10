import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Building2, Eye, Pause, Play, Plus, Search, Users } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty, Pill, StatusBadge } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { money, pct } from '../../lib'

export function DeveloperProjects() {
  const { state, session, setProjectStatus } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')

  const mine = state.projects.filter((p) => p.devId === session?.orgId)
  const rows = useMemo(() => {
    let list = mine
    if (status !== 'All') list = list.filter((p) => p.status === status.toLowerCase() || (status === 'In review' && p.status === 'pending'))
    const needle = q.trim().toLowerCase()
    if (needle) list = list.filter((p) => (p.name + p.area + p.type).toLowerCase().includes(needle))
    return list
  }, [mine, status, q])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Developer workspace</div>
          <h1>Projects & inventory.</h1>
          <div className="sub">Publish developments, set the commission and control exactly what brokers can see.</div>
        </div>
        <div className="actions">
          <button className="btn btn-dark" onClick={() => navigate('/developer/projects/new')}><Plus size={15} /> Add project</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ padding: 14 }}>
          <div className="row wrap" style={{ gap: 10 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--faint)' }} />
              <input className="input" style={{ paddingLeft: 36 }} placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              {['All', 'Live', 'In review', 'Draft', 'Paused'].map((s) => (
                <Pill key={s} active={status === s} onClick={() => setStatus(s)}>{s}</Pill>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        {rows.length === 0 ? (
          <Empty icon={<Building2 size={20} />} title="No projects match" text="Try a different filter, or add a new development." />
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Location</th>
                  <th>Commission</th>
                  <th>From price</th>
                  <th>Status</th>
                  <th>Interest</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="click" onClick={() => navigate(`/developer/projects/${p.id}`)}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <div style={{ width: 46, height: 40, borderRadius: 7, overflow: 'hidden', background: 'var(--paper-deep)', flex: 'none' }}>
                          <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div>
                          <div className="b sm">{p.name}</div>
                          <div className="xs muted">{p.type} · {p.beds}</div>
                        </div>
                      </div>
                    </td>
                    <td className="sm muted">{p.area}</td>
                    <td><span className="badge gold">{pct(p.commission)}</span></td>
                    <td className="num">{money(p.priceFrom, p.currency, true)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <span className="row xs muted" style={{ gap: 4 }}><Users size={12} /> {p.applications}</span>
                        <span className="row xs muted" style={{ gap: 4 }}><Eye size={12} /> {p.views}</span>
                      </div>
                    </td>
                    <td>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 5 }} onClick={(e) => e.stopPropagation()}>
                        <button className="btn btn-sm" onClick={() => navigate(`/developer/projects/${p.id}/edit`)}>Edit</button>
                        {p.status === 'live' ? (
                          <button className="btn btn-sm" title="Pause" onClick={() => { setProjectStatus(p.id, 'paused'); push('Project paused — hidden from brokers.') }}><Pause size={12} /></button>
                        ) : p.status === 'paused' ? (
                          <button className="btn btn-sm" title="Resume" onClick={() => { setProjectStatus(p.id, 'live'); push('Project is live again.') }}><Play size={12} /></button>
                        ) : (
                          <button className="btn btn-sm" onClick={() => navigate(`/developer/projects/${p.id}/edit`)}><ArrowUpRight size={12} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-body" style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="kpi"><div className="k">Portfolio value</div><div className="v">{money(mine.reduce((a, p) => a + p.priceFrom, 0), 'PKR', true)}</div></div>
          <div className="kpi"><div className="k">Live projects</div><div className="v">{mine.filter((p) => p.status === 'live').length}</div></div>
          <div className="kpi"><div className="k">Open requests</div><div className="v">{state.applications.filter((a) => a.status === 'requested' && mine.some((p) => p.id === a.projectId)).length}</div></div>
          <span className="grow" />
          <Badge tone="info">Tip: publish the commission upfront — brokers apply 3× faster.</Badge>
        </div>
      </div>
    </div>
  )
}
