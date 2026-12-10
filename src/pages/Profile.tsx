import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2, Check, Clock, CreditCard, Download, Globe2, Laptop, Lock,
  LogOut, Mail, MapPin, Pencil, Phone, ShieldCheck, Star, Users,
} from 'lucide-react'
import { useStore } from '../store'
import { Avatar, Badge, Empty, Field, Modal, Tabs } from '../components/UI'
import { useToast } from '../components/Toast'
import { date, money } from '../lib'

export function Profile() {
  const { state, session, org, updateOrg, logout } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const me = org()
  const [tab, setTab] = useState('overview')
  const [edit, setEdit] = useState(false)
  const [about, setAbout] = useState(me?.about || '')
  const [phone, setPhone] = useState(me?.phone || '')
  const [email, setEmail] = useState(me?.email || '')
  const [city, setCity] = useState(me?.city || '')
  const [twoFA, setTwoFA] = useState(true)
  const [alerts, setAlerts] = useState(true)

  const role = session?.role

  if (role === 'admin') {
    return (
      <div className="page">
        <div className="page-head">
          <div><div className="eyebrow">Platform administration</div><h1>Imran Siddiqui.</h1><div className="sub">Operations lead · RealtyBridge</div></div>
        </div>
        <div className="two-col">
          <div className="panel">
            <div className="panel-body">
              <div className="row" style={{ gap: 14 }}>
                <div className="avatar lg hue-5"><ShieldCheck size={22} /></div>
                <div><div className="b">{session?.name}</div><div className="xs muted">Platform administrator · full access</div></div>
              </div>
              <hr className="hairline" style={{ margin: '18px 0' }} />
              <div className="grid2">
                <div className="kpi"><div className="k">Organizations</div><div className="v">{state.orgs.length}</div></div>
                <div className="kpi"><div className="k">Live projects</div><div className="v">{state.projects.filter((p) => p.status === 'live').length}</div></div>
                <div className="kpi"><div className="k">Pending approvals</div><div className="v">{state.orgs.filter((o) => o.status === 'pending').length}</div></div>
                <div className="kpi"><div className="k">Open reports</div><div className="v">{state.reports.filter((r) => r.status === 'open').length}</div></div>
              </div>
            </div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3>Security</h3><Badge tone="ok">Protected</Badge></div>
            <div className="panel-body">
              <div className="row between" style={{ padding: '10px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Two-factor authentication</div><div className="xs muted">Required for all administrators</div></div>
                <span className="switch on" />
              </div>
              <div className="row between" style={{ padding: '10px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Active session</div><div className="xs muted">This device · Chrome on Windows</div></div>
                <Laptop size={16} style={{ color: 'var(--faint)' }} />
              </div>
              <button className="btn btn-block" style={{ marginTop: 14 }} onClick={() => { logout(); navigate('/login') }}><LogOut size={14} /> Sign out</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!me) return <div className="page"><Empty title="Profile not found" /></div>

  const reviews = state.ratings.filter((r) => r.to === me.id)
  const projects = state.projects.filter((p) => p.devId === me.id && p.status === 'live')
  const myApps = state.applications.filter((a) => (role === 'broker' ? a.brokerId === me.id : state.projects.some((p) => p.id === a.projectId && p.devId === me.id)))
  const strength = Math.min(100, 40 + me.specialties.length * 10 + me.areas.length * 5 + (me.docs.length >= 2 ? 20 : 10) + (me.verified ? 10 : 0))

  const save = () => {
    updateOrg(me.id, { about, phone, email, city })
    setEdit(false)
    push('Profile updated.')
  }

  return (
    <div className="page">
      <div className="panel" style={{ overflow: 'hidden' }}>
        <div style={{ background: 'var(--ink)', padding: '26px 24px', backgroundImage: 'radial-gradient(500px 260px at 90% 0%, rgba(169,131,101,.22), transparent 65%)' }}>
          <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>
            <div className="avatar lg" style={{ width: 64, height: 64, fontSize: 20, borderRadius: 14 }}>{me.name.slice(0, 2).toUpperCase()}</div>
            <div className="grow">
              <div className="row wrap" style={{ gap: 8 }}>
                <span className="eyebrow" style={{ color: 'var(--gold-bright)' }}>{me.type} · {me.kind === 'company' ? `${me.size}-person team` : 'Independent'}</span>
                {me.verified && <Badge tone="ok" icon={<ShieldCheck size={12} />}>Verified</Badge>}
              </div>
              <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 500, fontSize: 32, color: '#fff', marginTop: 5, letterSpacing: '-.02em' }}>{me.name}</h1>
              <div className="row xs" style={{ color: '#a8a294', gap: 6, marginTop: 4 }}><MapPin size={12} /> {me.city}, {me.country} · member since {date(me.joined)}</div>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,.08)', borderColor: 'rgba(255,255,255,.16)', color: '#fff' }} onClick={() => setEdit(true)}><Pencil size={13} /> Edit profile</button>
              {role === 'developer' && <button className="btn btn-sm btn-gold" onClick={() => navigate('/developer/billing')}><CreditCard size={13} /> {me.plan}</button>}
            </div>
          </div>
        </div>
        <div className="panel-body">
          <div className="row wrap" style={{ gap: 28, justifyContent: 'space-between' }}>
            <div className="row" style={{ gap: 28 }}>
              <div className="kpi"><div className="k">Rating</div><div className="v">★ {me.rating.toFixed(1)} <span className="xs muted">({me.ratingCount})</span></div></div>
              <div className="kpi"><div className="k">Closed collaborations</div><div className="v">{me.dealsClosed}</div></div>
              <div className="kpi"><div className="k">Response time</div><div className="v">{me.responseHrs}h</div></div>
              <div className="kpi"><div className="k">{role === 'developer' ? 'Live projects' : 'Collaborations'}</div><div className="v">{role === 'developer' ? projects.length : myApps.length}</div></div>
            </div>
            <div style={{ width: 220 }}>
              <div className="row between xs muted"><span>Profile strength</span><b>{strength}%</b></div>
              <div style={{ height: 5, background: '#e9e2d3', borderRadius: 99, marginTop: 6, overflow: 'hidden' }}><div style={{ width: `${strength}%`, height: '100%', background: 'var(--gold)' }} /></div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <Tabs value={tab} onChange={setTab} items={[
          { key: 'overview', label: 'Overview' },
          { key: 'reviews', label: 'Reviews', count: reviews.length },
          { key: 'documents', label: 'Documents' },
          { key: 'security', label: 'Security' },
        ]} />
      </div>

      {tab === 'overview' && (
        <div className="two-col" style={{ marginTop: 16 }}>
          <div className="stack">
            <div className="panel">
              <div className="panel-head"><h3>About</h3></div>
              <div className="panel-body"><p className="sm muted" style={{ lineHeight: 1.75 }}>{me.about}</p></div>
            </div>
            <div className="panel">
              <div className="panel-head"><h3>Business details</h3></div>
              <div className="panel-body">
                <div className="grid2">
                  {[
                    ['Representative', me.rep, Users],
                    ['Email', me.email, Mail],
                    ['Phone', me.phone, Phone],
                    ['Licence / registration', me.reg || '—', ShieldCheck],
                  ].map(([k, v, Icon]) => (
                    <div key={k as string} style={{ padding: '8px 0' }}>
                      <div className="xs faint b" style={{ letterSpacing: '.1em', textTransform: 'uppercase' }}>{k as string}</div>
                      <div className="row sm" style={{ gap: 6, marginTop: 4 }}><Icon size={13} style={{ color: 'var(--gold)' }} /> {v as string}</div>
                    </div>
                  ))}
                </div>
                <hr className="hairline" style={{ margin: '10px 0' }} />
                <div className="grid2">
                  <div><div className="xs faint b">SPECIALTIES</div><div className="tag-row" style={{ marginTop: 6 }}>{me.specialties.map((s) => <span key={s} className="tag">{s}</span>)}</div></div>
                  <div><div className="xs faint b">SERVICE AREAS</div><div className="sm muted" style={{ marginTop: 6 }}>{me.areas.join(', ')}</div></div>
                </div>
              </div>
            </div>
          </div>
          <div className="stack">
            <div className="panel">
              <div className="panel-head"><h3>Team</h3>{role === 'developer' && <button className="link xs" onClick={() => navigate('/developer/team')}>Manage</button>}</div>
              <div className="panel-body">
                {me.team.slice(0, 4).map((t) => (
                  <div key={t.id} className="row" style={{ gap: 10, padding: '9px 0', borderBottom: '1px solid #eee7d9' }}>
                    <Avatar name={t.name} size="sm" hue={t.role === 'Owner' ? 1 : 5} />
                    <div className="grow"><div className="b sm">{t.name}</div><div className="xs muted">{t.email}</div></div>
                    <Badge tone={t.role === 'Owner' ? 'gold' : 'mute'}>{t.role}</Badge>
                  </div>
                ))}
                {me.team.length > 4 && <div className="xs faint" style={{ marginTop: 8 }}>+{me.team.length - 4} more members</div>}
              </div>
            </div>
            <div className="panel">
              <div className="panel-head"><h3>Languages</h3></div>
              <div className="panel-body">
                <div className="row wrap" style={{ gap: 6 }}>{me.languages.map((l) => <span key={l} className="tag"><Globe2 size={12} /> {l}</span>)}</div>
                <div className="xs faint" style={{ marginTop: 8 }}>Urdu is the default for Pakistani brokers; Arabic for GCC partners.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="panel-head"><h3>Verified reviews</h3><span className="xs faint">From closed collaborations only</span></div>
          <div className="panel-body">
            {reviews.length === 0 && <Empty icon={<Star size={20} />} title="No reviews yet" text="A review opens after a collaboration is closed." />}
            {reviews.map((r) => {
              const from = org(r.from)
              const project = r.projectId ? state.projects.find((p) => p.id === r.projectId) : null
              return (
                <div key={r.id} style={{ padding: '14px 0', borderBottom: '1px solid #eee7d9' }}>
                  <div className="row" style={{ gap: 10 }}>
                    <Avatar name={from?.name || ''} hue={from?.hue || 0} size="sm" />
                    <div className="grow"><div className="b sm">{from?.name || 'Partner'}</div><div className="xs muted">{project ? project.name : 'General'} · {date(r.at)}</div></div>
                    <div className="row" style={{ gap: 2 }}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= r.score ? 'var(--gold)' : 'none'} color={n <= r.score ? 'var(--gold)' : '#ddd4c2'} />)}</div>
                  </div>
                  <div className="sm muted" style={{ marginTop: 8, lineHeight: 1.6 }}>“{r.comment}”</div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'documents' && (
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="panel-head"><h3>Verification documents</h3><Badge tone="ok">{me.docs.filter((d) => d.status === 'verified').length} verified</Badge></div>
          <div className="panel-body">
            {me.docs.map((d) => (
              <div key={d.name} className="doc-row">
                <div className="doc-ic" style={{ background: d.status === 'verified' ? 'var(--green-wash)' : 'var(--amber-wash)', color: d.status === 'verified' ? 'var(--green)' : 'var(--amber)' }}>
                  {d.status === 'verified' ? <Check size={15} /> : <Clock size={15} />}
                </div>
                <div className="grow"><div className="b sm">{d.name}</div><div className="xs muted">{d.file}</div></div>
                <Badge tone={d.status === 'verified' ? 'ok' : d.status === 'pending' ? 'warn' : 'bad'}>{d.status}</Badge>
              </div>
            ))}
            <div className="inline-note" style={{ marginTop: 14 }}><Lock size={14} /> Documents are encrypted at rest and visible only to the RealtyBridge verification team.</div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="two-col" style={{ marginTop: 16 }}>
          <div className="panel">
            <div className="panel-head"><h3>Preferences & security</h3></div>
            <div className="panel-body">
              <div className="row between" style={{ padding: '11px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Two-factor authentication</div><div className="xs muted">Required on every new device</div></div>
                <button className={`switch ${twoFA ? 'on' : ''}`} onClick={() => setTwoFA(!twoFA)} />
              </div>
              <div className="row between" style={{ padding: '11px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Login alerts</div><div className="xs muted">Email me about new sign-ins</div></div>
                <button className={`switch ${alerts ? 'on' : ''}`} onClick={() => setAlerts(!alerts)} />
              </div>
              <div className="row between" style={{ padding: '11px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Contact masking</div><div className="xs muted">Phone numbers, emails and links are hidden in chat</div></div>
                <Badge tone="ok">Always on</Badge>
              </div>
              <div className="row between" style={{ padding: '11px 0' }}>
                <div><div className="b sm">Active session</div><div className="xs muted">Chrome on Windows · Dubai</div></div>
                <Laptop size={16} style={{ color: 'var(--faint)' }} />
              </div>
            </div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3>Account</h3></div>
            <div className="panel-body">
              <div className="row between sm" style={{ padding: '8px 0' }}><span className="muted">Organization ID</span><span className="mono">{me.id}</span></div>
              <div className="row between sm" style={{ padding: '8px 0' }}><span className="muted">Status</span><Badge tone="ok">{me.status}</Badge></div>
              {role === 'developer' && <div className="row between sm" style={{ padding: '8px 0' }}><span className="muted">Plan</span><span>{me.plan} · {money(me.plan === 'Enterprise' ? 265000 : me.plan === 'Growth' ? 115000 : 60000, 'PKR')}/mo</span></div>}
              <button className="btn btn-block" style={{ marginTop: 14 }} onClick={() => { logout(); navigate('/login') }}><LogOut size={14} /> Sign out</button>
              <button className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 6, color: 'var(--red)' }}>Deactivate account</button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Edit profile"
        sub={`${me.name} · ${me.type}`}
        footer={<><button className="btn" onClick={() => setEdit(false)}>Cancel</button><button className="btn btn-dark" onClick={save}>Save changes</button></>}
      >
        <Field label="About"><textarea className="input" value={about} onChange={(e) => setAbout(e.target.value)} /></Field>
        <div className="grid2" style={{ marginTop: 12 }}>
          <Field label="Email"><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Phone"><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="City"><input className="input" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
          <Field label="Representative"><input className="input" value={me.rep} disabled /></Field>
        </div>
      </Modal>
    </div>
  )
}
