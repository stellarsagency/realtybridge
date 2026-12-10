import { useState } from 'react'
import { Check, Flag, MessageSquare, ShieldCheck } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, date } from '../../lib'

export function AdminReports() {
  const { state, resolveReport } = useStore()
  const { push } = useToast()
  const [tab, setTab] = useState('open')
  const open = state.reports.filter((r) => r.status === 'open')
  const resolved = state.reports.filter((r) => r.status === 'resolved')
  const rows = tab === 'open' ? open : resolved

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · trust & safety</div>
          <h1>Reports & audit.</h1>
          <div className="sub">Flagged chats, listings and users — plus a complete record of every privileged action.</div>
        </div>
        <div className="actions"><Badge tone={open.length ? 'warn' : 'ok'}>{open.length} open</Badge></div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div className="k">Open reports</div><div className="v">{open.length}</div><div className="d"><span>awaiting moderation</span></div></div>
        <div className="stat"><div className="k">Resolved</div><div className="v">{resolved.length}</div><div className="d"><span>last 30 days</span></div></div>
        <div className="stat"><div className="k">Contact attempts blocked</div><div className="v">{state.reports.filter((r) => r.kind === 'Chat').length}</div><div className="d"><span>automatic filter</span></div></div>
        <div className="stat"><div className="k">Audit events</div><div className="v">{state.audit.length}</div><div className="d"><span>all actions logged</span></div></div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs value={tab} onChange={setTab} items={[
            { key: 'open', label: 'Open', count: open.length },
            { key: 'resolved', label: 'Resolved', count: resolved.length },
          ]} />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<Flag size={20} />} title="Queue clear" />}
          {rows.map((r) => (
            <div key={r.id} className="panel" style={{ marginBottom: 10, boxShadow: 'none' }}>
              <div className="panel-body" style={{ display: 'flex', gap: 13, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div className="doc-ic" style={{ width: 36, height: 36, background: r.status === 'open' ? 'var(--red-wash)' : 'var(--green-wash)', color: r.status === 'open' ? 'var(--red)' : 'var(--green)' }}>
                  {r.kind === 'Chat' ? <MessageSquare size={15} /> : <Flag size={15} />}
                </div>
                <div className="grow" style={{ minWidth: 240 }}>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <b className="sm">{r.kind} · {r.target}</b>
                    <StatusBadge status={r.status} />
                    <span className="xs faint">{r.id} · {ago(r.at)}</span>
                  </div>
                  <div className="xs muted" style={{ marginTop: 3 }}>Reported by {r.by}</div>
                  <div className="sm" style={{ marginTop: 7 }}>{r.reason}</div>
                </div>
                {r.status === 'open' && (
                  <button className="btn btn-sm" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { resolveReport(r.id); push('Report resolved.') }}>
                    <Check size={12} /> Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head"><h3>Audit trail</h3><ShieldCheck size={15} style={{ color: 'var(--gold)' }} /></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>When</th><th>Actor</th><th>Role</th><th>Action</th><th>Object</th></tr></thead>
            <tbody>
              {state.audit.map((a) => (
                <tr key={a.id}>
                  <td className="xs muted nowrap">{date(a.at, true)}</td>
                  <td className="sm b">{a.actor}</td>
                  <td><Badge tone="mute">{a.role}</Badge></td>
                  <td className="sm">{a.action}</td>
                  <td className="sm muted">{a.object}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
