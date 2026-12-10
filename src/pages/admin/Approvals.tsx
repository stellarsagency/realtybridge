import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Building2, Check, FileText, ShieldCheck, X } from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Empty, Field, Modal, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, date } from '../../lib'

export function AdminApprovals() {
  const { state, approveOrg, rejectOrg } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('pending')
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const pending = state.orgs.filter((o) => o.status === 'pending')
  const approved = state.orgs.filter((o) => o.status === 'active')
  const rejected = state.orgs.filter((o) => o.status === 'rejected')
  const rows = tab === 'pending' ? pending : tab === 'approved' ? approved : rejected
  const target = state.orgs.find((o) => o.id === rejecting)

  const confirmReject = () => {
    if (!target) return
    if (reason.trim().length < 5) { push('Enter a clear reason.', 'err'); return }
    rejectOrg(target.id, reason.trim())
    setRejecting(null)
    setReason('')
    push('Organization rejected.')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · verification</div>
          <h1>Partner approvals.</h1>
          <div className="sub">Only verified companies can access the market. Check every document before approving.</div>
        </div>
        <div className="actions">
          <Badge tone="warn">{pending.length} awaiting decision</Badge>
        </div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs value={tab} onChange={setTab} items={[
            { key: 'pending', label: 'Pending', count: pending.length },
            { key: 'approved', label: 'Approved', count: approved.length },
            { key: 'rejected', label: 'Rejected', count: rejected.length },
          ]} />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<BadgeCheck size={20} />} title="Nothing in this queue" />}
          {rows.map((o) => (
            <div key={o.id} className="panel" style={{ marginBottom: 12, boxShadow: 'none' }}>
              <div className="panel-body">
                <div className="row" style={{ alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                  <Avatar name={o.name} hue={o.hue} size="lg" />
                  <div className="grow" style={{ minWidth: 240 }}>
                    <div className="row wrap" style={{ gap: 8 }}>
                      <b style={{ fontSize: 16 }}>{o.name}</b>
                      <Badge tone="info">{o.type === 'developer' ? 'Developer' : o.kind === 'company' ? `${o.size}-person brokerage` : 'Independent agent'}</Badge>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="xs muted" style={{ marginTop: 3 }}>{o.rep} · {o.city}, {o.country} · submitted {ago(o.submitted || o.joined)}</div>
                    <div className="grid2" style={{ marginTop: 12, gap: 10 }}>
                      {o.docs.map((d) => (
                        <div key={d.name} className="row" style={{ gap: 8 }}>
                          <div className="doc-ic" style={{ width: 28, height: 28, background: d.status === 'verified' ? 'var(--green-wash)' : 'var(--amber-wash)', color: d.status === 'verified' ? 'var(--green)' : 'var(--amber)' }}>
                            <FileText size={12} />
                          </div>
                          <div className="grow" style={{ minWidth: 0 }}>
                            <div className="xs b" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                            <div className="xs faint">{d.file} · {d.status}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col" style={{ gap: 6, minWidth: 160 }}>
                    {o.status === 'pending' ? (
                      <>
                        <button className="btn btn-sm btn-block" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { approveOrg(o.id); push(`${o.name} approved.`) }}>
                          <Check size={12} /> Approve partner
                        </button>
                        <button className="btn btn-sm btn-block" onClick={() => { setRejecting(o.id); setReason('') }}>
                          <X size={12} /> Reject
                        </button>
                        <button className="btn btn-sm btn-ghost btn-block" onClick={() => push('Document viewer would open here (demo).')}>Review documents</button>
                      </>
                    ) : (
                      <div className="xs muted" style={{ textAlign: 'right' }}>
                        {o.status === 'active' ? `Verified · joined ${date(o.joined)}` : <span style={{ color: 'var(--red)' }}>{o.reason}</span>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-body" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="doc-ic"><ShieldCheck size={16} /></div>
          <div className="grow"><div className="b sm">Two-person verification policy</div><div className="xs muted" style={{ marginTop: 2 }}>High-risk accounts (new developers, brokers with no history) require a second reviewer before activation.</div></div>
          <button className="btn btn-sm" onClick={() => navigate('/admin/settings')}>Review policy</button>
        </div>
      </div>

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title={`Reject ${target?.name || 'application'}`}
        sub="The applicant will see this reason and can resubmit."
        footer={<><button className="btn" onClick={() => setRejecting(null)}>Cancel</button><button className="btn btn-danger" onClick={confirmReject}>Reject application</button></>}
      >
        <Field label="Reason (shared with the applicant)">
          <textarea className="input" placeholder="e.g. Registration certificate is unreadable — please re-upload." value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <div className="inline-note" style={{ marginTop: 10 }}><Building2 size={14} /> Rejections are logged in the audit trail and notify the applicant by email.</div>
      </Modal>
    </div>
  )
}
