import { useState } from 'react'
import { Mail, Plus, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Field, Modal, Select } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { isEmail } from '../../lib'

export function DeveloperTeam() {
  const { state, session, org, inviteMember, removeMember } = useStore()
  const { push } = useToast()
  const me = org()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'Manager' | 'Agent'>('Agent')
  const [err, setErr] = useState('')

  const team = me?.team || []

  const invite = () => {
    if (!name.trim()) { setErr('Enter a name.'); return }
    if (!isEmail(email)) { setErr('Enter a valid email.'); return }
    inviteMember({ name: name.trim(), email: email.trim(), role })
    setOpen(false)
    setName(''); setEmail(''); setErr('')
    push('Invitation sent.')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Developer workspace · {me?.plan} plan</div>
          <h1>Team.</h1>
          <div className="sub">Invite your sales team. Every member works under the same verified company account.</div>
        </div>
        <div className="actions">
          <button className="btn btn-dark" onClick={() => setOpen(true)}><UserPlus size={15} /> Invite member</button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div className="k">Team members</div><div className="v">{team.length}</div><div className="d"><span>{team.filter((t) => t.status === 'active').length} active</span></div></div>
        <div className="stat"><div className="k">Seats included</div><div className="v">{me?.plan === 'Enterprise' ? 'Unlimited' : me?.plan === 'Growth' ? '2' : '1'}</div><div className="d"><span>{me?.plan} plan</span></div></div>
        <div className="stat"><div className="k">Pending invites</div><div className="v">{team.filter((t) => t.status === 'invited').length}</div><div className="d"><span>expire after 7 days</span></div></div>
        <div className="stat"><div className="k">Owner</div><div className="v" style={{ fontSize: 22 }}>{me?.rep.split(' ')[0]}</div><div className="d"><span>full account control</span></div></div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head"><h3>Members</h3><Badge tone="info">{team.length} of {me?.plan === 'Enterprise' ? '∞' : me?.plan === 'Growth' ? 2 : 1} seats</Badge></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Email</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>
              {team.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <Avatar name={t.name} hue={t.role === 'Owner' ? 1 : 5} size="sm" />
                      <div><div className="b sm">{t.name}</div><div className="xs muted">{t.role === 'Owner' ? 'Account owner' : 'Sales team'}</div></div>
                    </div>
                  </td>
                  <td><Badge tone={t.role === 'Owner' ? 'gold' : 'mute'}>{t.role}</Badge></td>
                  <td><Badge tone={t.status === 'active' ? 'ok' : 'warn'}>{t.status}</Badge></td>
                  <td className="sm muted">{t.email}</td>
                  <td style={{ textAlign: 'right' }}>
                    {t.role !== 'Owner' ? (
                      <button className="btn btn-sm btn-ghost" onClick={() => { removeMember(t.id); push('Member removed.') }}><Trash2 size={13} /></button>
                    ) : (
                      <span className="xs faint row" style={{ justifyContent: 'flex-end', gap: 4 }}><ShieldCheck size={12} /> Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="two-col" style={{ marginTop: 16 }}>
        <div className="panel">
          <div className="panel-body">
            <div className="row" style={{ gap: 12 }}>
              <div className="doc-ic"><Users size={16} /></div>
              <div className="grow">
                <div className="b sm">One company, one reputation</div>
                <div className="xs muted" style={{ marginTop: 3 }}>Reviews and commission history attach to the company, not the individual agent. Team members inherit the verified badge.</div>
              </div>
            </div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-body">
            <div className="row" style={{ gap: 12 }}>
              <div className="doc-ic"><Mail size={16} /></div>
              <div className="grow">
                <div className="b sm">Invitations expire in 7 days</div>
                <div className="xs muted" style={{ marginTop: 3 }}>Invitees receive an email from RealtyBridge. They must verify their identity before accessing inventory.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Invite a team member"
        sub="They will join under your verified company account."
        footer={<><button className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-dark" onClick={invite}><Plus size={14} /> Send invite</button></>}
      >
        <div className="grid2">
          <Field label="Full name" error={err}><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sara Nasser" /></Field>
          <Field label="Work email"><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.ae" /></Field>
        </div>
        <Field label="Role" hint="Managers can approve broker requests; agents can manage inventory and chat.">
          <Select value={role} onChange={(v) => setRole(v as 'Manager' | 'Agent')}>
            <option>Agent</option>
            <option>Manager</option>
          </Select>
        </Field>
      </Modal>
    </div>
  )
}
