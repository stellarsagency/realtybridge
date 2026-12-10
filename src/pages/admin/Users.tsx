import { useMemo, useState } from 'react'
import { BadgeCheck, Building2, Search, ShieldCheck, UserX } from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Drawer, Empty, Pill, StatusBadge } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { date, money, pct } from '../../lib'
import type { Org } from '../../types'

export function AdminUsers() {
  const { state, approveOrg, updateOrg } = useStore()
  const { push } = useToast()
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const [status, setStatus] = useState('All')
  const [view, setView] = useState<Org | null>(null)

  const rows = useMemo(() => {
    let list = state.orgs
    if (type !== 'All') list = list.filter((o) => o.type === type.toLowerCase())
    if (status !== 'All') list = list.filter((o) => o.status === status.toLowerCase())
    const n = q.trim().toLowerCase()
    if (n) list = list.filter((o) => (o.name + o.rep + o.city + o.id).toLowerCase().includes(n))
    return list
  }, [state.orgs, q, type, status])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · directory</div>
          <h1>Users & partners.</h1>
          <div className="sub">{state.orgs.length} organizations registered · {state.orgs.filter((o) => o.verified).length} verified.</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ padding: 14 }}>
          <div className="row wrap" style={{ gap: 10 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--faint)' }} />
              <input className="input" style={{ paddingLeft: 36 }} placeholder="Search name, representative, city or ID" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              {['All', 'Developer', 'Broker'].map((t) => <Pill key={t} active={type === t} onClick={() => setType(t)}>{t}</Pill>)}
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              {['All', 'Active', 'Pending', 'Suspended'].map((s) => <Pill key={s} active={status === s} onClick={() => setStatus(s)}>{s}</Pill>)}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        {rows.length === 0 ? <Empty icon={<Building2 size={20} />} title="No partners match" /> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Organization</th><th>Type</th><th>Location</th><th>Plan</th><th>Rating</th><th>Deals</th><th>Status</th><th>Joined</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id} className="click" onClick={() => setView(o)}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <Avatar name={o.name} hue={o.hue} size="sm" />
                        <div><div className="b sm">{o.name}</div><div className="xs muted">{o.rep} · {o.id}</div></div>
                      </div>
                    </td>
                    <td><Badge tone={o.type === 'developer' ? 'gold' : 'info'}>{o.type}</Badge></td>
                    <td className="sm muted">{o.city}</td>
                    <td className="sm">{o.type === 'developer' ? o.plan : '—'}</td>
                    <td><span className="badge warn">★ {o.rating.toFixed(1)}</span></td>
                    <td className="num">{o.dealsClosed}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="xs muted">{date(o.joined)}</td>
                    <td style={{ textAlign: 'right' }}><button className="btn btn-sm btn-ghost">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Drawer open={!!view} onClose={() => setView(null)} title={view?.name || 'Partner'}>
        {view && (
          <div style={{ padding: 20 }}>
            <div className="row" style={{ gap: 12 }}>
              <Avatar name={view.name} hue={view.hue} size="lg" />
              <div><div className="b">{view.name}</div><div className="xs muted">{view.rep} · {view.city}, {view.country}</div><StatusBadge status={view.status} /></div>
            </div>
            <div className="grid2" style={{ marginTop: 18 }}>
              <div className="kpi"><div className="k">Type</div><div className="v" style={{ fontSize: 16, textTransform: 'capitalize' }}>{view.type}</div></div>
              <div className="kpi"><div className="k">Rating</div><div className="v" style={{ fontSize: 16 }}>★ {view.rating.toFixed(1)} ({view.ratingCount})</div></div>
              <div className="kpi"><div className="k">Deals closed</div><div className="v" style={{ fontSize: 16 }}>{view.dealsClosed}</div></div>
              <div className="kpi"><div className="k">Response</div><div className="v" style={{ fontSize: 16 }}>{view.responseHrs}h</div></div>
              <div className="kpi"><div className="k">Plan</div><div className="v" style={{ fontSize: 16 }}>{view.plan}</div></div>
              <div className="kpi"><div className="k">Monthly</div><div className="v" style={{ fontSize: 16 }}>{view.type === 'developer' ? money(view.plan === 'Enterprise' ? 265000 : view.plan === 'Growth' ? 115000 : 60000, 'PKR') : 'Free'}</div></div>
            </div>
            <hr className="hairline" style={{ margin: '18px 0' }} />
            <div className="label">Documents</div>
            {view.docs.map((d) => (
              <div key={d.name} className="row between" style={{ padding: '7px 0' }}>
                <span className="sm">{d.name}</span>
                <Badge tone={d.status === 'verified' ? 'ok' : d.status === 'pending' ? 'warn' : 'bad'}>{d.status}</Badge>
              </div>
            ))}
            <hr className="hairline" style={{ margin: '18px 0' }} />
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              {view.status === 'pending' && <button className="btn btn-sm" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { approveOrg(view.id); setView(null); push('Partner approved.') }}><BadgeCheck size={13} /> Approve</button>}
              {view.status === 'active' && <button className="btn btn-sm btn-danger" onClick={() => { updateOrg(view.id, { status: 'suspended', verified: false }); setView(null); push('Partner suspended.') }}><UserX size={13} /> Suspend</button>}
              {view.status === 'suspended' && <button className="btn btn-sm" onClick={() => { updateOrg(view.id, { status: 'active', verified: true }); setView(null); push('Partner reactivated.') }}><ShieldCheck size={13} /> Reactivate</button>}
              <button className="btn btn-sm" onClick={() => push('Full audit history would open here (demo).')}>Audit history</button>
            </div>
            <div className="inline-note" style={{ marginTop: 14 }}><ShieldCheck size={14} /> Actions are logged with your name and timestamp.</div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
