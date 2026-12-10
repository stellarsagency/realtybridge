import { useState } from 'react'
import { Megaphone, MousePointerClick, ShieldCheck, Wallet } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty, Field, Modal, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { money } from '../../lib'

export function AdminAds() {
  const { state, org, setAdStatus } = useStore()
  const { push } = useToast()
  const [tab, setTab] = useState('pending')
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const pending = state.ads.filter((a) => a.status === 'pending')
  const all = state.ads
  const rows = tab === 'pending' ? pending : all
  const live = state.ads.filter((a) => a.status === 'live')
  const spend = state.ads.filter((a) => ['live', 'ended'].includes(a.status)).reduce((a, c) => a + c.budget, 0)
  const impressions = state.ads.reduce((a, c) => a + c.impressions, 0)
  const clicks = state.ads.reduce((a, c) => a + c.clicks, 0)
  const target = state.ads.find((a) => a.id === rejecting)

  const reject = () => {
    if (!target) return
    if (reason.trim().length < 5) { push('Enter a rejection reason.', 'err'); return }
    setAdStatus(target.id, 'rejected', reason.trim())
    setRejecting(null)
    setReason('')
    push('Campaign rejected.')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · advertising</div>
          <h1>Campaign moderation.</h1>
          <div className="sub">Every creative is reviewed against the marketing policy before it reaches brokers.</div>
        </div>
        <div className="actions"><Badge tone="warn">{pending.length} awaiting review</Badge></div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div className="k">Live campaigns</div><div className="v">{live.length}</div><div className="d"><span>{state.ads.filter((a) => a.status === 'paused').length} paused</span></div></div>
        <div className="stat"><div className="k">Committed spend</div><div className="v">{money(spend, 'PKR', true)}</div><div className="d"><span>banner · popup · events</span></div></div>
        <div className="stat"><div className="k">Impressions</div><div className="v">{impressions.toLocaleString()}</div><div className="d"><span>platform-wide</span></div></div>
        <div className="stat"><div className="k">Blended CTR</div><div className="v">{((clicks / Math.max(1, impressions)) * 100).toFixed(1)}%</div><div className="d"><span>{clicks.toLocaleString()} clicks</span></div></div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs value={tab} onChange={setTab} items={[
            { key: 'pending', label: 'In review', count: pending.length },
            { key: 'all', label: 'All campaigns', count: all.length },
          ]} />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<Megaphone size={20} />} title="Nothing in this queue" />}
          {rows.map((a) => (
            <div key={a.id} className="panel" style={{ marginBottom: 10, boxShadow: 'none' }}>
              <div className="panel-body" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div className="doc-ic" style={{ width: 42, height: 42 }}><Megaphone size={17} /></div>
                <div className="grow" style={{ minWidth: 240 }}>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <b className="sm">{a.title}</b>
                    <Badge tone="gold">{a.type}</Badge>
                    <StatusBadge status={a.status} />
                    <span className="xs faint">Ref {a.id}</span>
                  </div>
                  <div className="xs muted" style={{ marginTop: 4 }}>{org(a.devId)?.name} · {a.placement}</div>
                  <div className="row wrap xs muted" style={{ gap: 14, marginTop: 8 }}>
                    <span>{a.start} → {a.end}</span>
                    <span>{money(a.budget, 'PKR')} budget</span>
                    <span>{a.impressions.toLocaleString()} impressions · {a.clicks} clicks</span>
                  </div>
                  {a.note && <div className="inline-note bad" style={{ marginTop: 9 }}>{a.note}</div>}
                </div>
                <div className="col" style={{ gap: 6, minWidth: 160 }}>
                  {a.status === 'pending' ? (
                    <>
                      <button className="btn btn-sm btn-block" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { setAdStatus(a.id, 'live'); push('Campaign approved and live.') }}>
                        Approve & publish
                      </button>
                      <button className="btn btn-sm btn-block" onClick={() => { setRejecting(a.id); setReason('') }}>Reject with reason</button>
                    </>
                  ) : (
                    <div className="xs muted" style={{ textAlign: 'right' }}>
                      {a.status === 'live' ? 'Live to brokers' : a.status === 'rejected' ? <span style={{ color: 'var(--red)' }}>Rejected</span> : a.status}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col" style={{ marginTop: 4 }}>
        <div className="panel">
          <div className="panel-head"><h3>Policy reminders</h3><ShieldCheck size={15} style={{ color: 'var(--gold)' }} /></div>
          <div className="panel-body">
            <ul className="timeline">
              <li><b>No guaranteed returns.</b> Yield or return claims must be substantiated and approved.</li>
              <li><b>Owner authorisation.</b> The developer must be authorised to market the linked inventory.</li>
              <li><b>Accurate commission.</b> The advertised rate must match the published project commission.</li>
            </ul>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Performance</h3><MousePointerClick size={15} style={{ color: 'var(--gold)' }} /></div>
          <div className="panel-body">
            <div className="grid2">
              <div className="kpi"><div className="k">Cost per click</div><div className="v">{clicks ? money(spend / clicks, 'PKR') : '—'}</div></div>
              <div className="kpi"><div className="k">Cost per mille</div><div className="v">{impressions ? money(spend / impressions * 1000, 'PKR') : '—'}</div></div>
              <div className="kpi"><div className="k">Total budget</div><div className="v">{money(state.ads.reduce((a, c) => a + c.budget, 0), 'PKR', true)}</div></div>
              <div className="kpi"><div className="k">Rejections</div><div className="v">{state.ads.filter((a) => a.status === 'rejected').length}</div></div>
            </div>
            <div className="inline-note" style={{ marginTop: 12 }}><Wallet size={14} /> Campaign budgets are billed on the developer's monthly invoice.</div>
          </div>
        </div>
      </div>

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject campaign"
        sub={target?.title}
        footer={<><button className="btn" onClick={() => setRejecting(null)}>Cancel</button><button className="btn btn-danger" onClick={reject}>Reject campaign</button></>}
      >
        <Field label="Reason (shared with the developer)">
          <textarea className="input" placeholder="e.g. The yield claim could not be substantiated. Please resubmit without the guarantee." value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </Modal>
    </div>
  )
}
