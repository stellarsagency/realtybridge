import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Bookmark, Building2, Calendar, Check, ChevronRight, Download,
  FileText, Flag, Handshake, MapPin, MessageSquare, Percent, ShieldCheck, Sparkles, Users,
} from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty, Modal, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, money, pct } from '../../lib'

export function BrokerProjectDetail() {
  const { id } = useParams()
  const { state, session, org, apply, toggleSaved, startThread } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('overview')
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [agree, setAgree] = useState(false)
  const [agree2, setAgree2] = useState(false)
  const [error, setError] = useState('')

  const project = state.projects.find((p) => p.id === id)
  if (!project) return <div className="page"><Empty title="Development not found" text="It may have been removed by the developer." /></div>
  const dev = org(project.devId)
  const mine = state.applications.find((a) => a.projectId === project.id && a.brokerId === session?.orgId && a.status !== 'declined')
  const declined = state.applications.find((a) => a.projectId === project.id && a.brokerId === session?.orgId && a.status === 'declined')
  const saved = (state.saved[session?.orgId || ''] || []).includes(project.id)
  const others = state.applications.filter((a) => a.projectId === project.id && a.status !== 'declined' && a.brokerId !== session?.orgId).length
  const estimate = project.priceFrom * project.commission / 100

  const submit = () => {
    if (message.trim().length < 20) { setError('Add a short note about your client (at least 20 characters).'); return }
    if (!agree || !agree2) { setError('Please confirm both declarations.'); return }
    apply(project.id, message.trim())
    setOpen(false)
    push('Request sent — the developer will respond shortly.')
  }

  const messageDev = () => {
    const tid = startThread(project.devId, project.id)
    navigate(`/broker/messages?t=${tid}`)
  }

  return (
    <div className="page">
      <div className="row between" style={{ marginBottom: 16 }}>
        <button className="btn btn-sm btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back to discover</button>
        <div className="row" style={{ gap: 8 }}>
          <button className={`btn btn-sm ${saved ? 'btn-soft' : ''}`} onClick={() => toggleSaved(project.id)}>
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
          </button>
          <button className="btn btn-sm"><Flag size={13} /> Report</button>
        </div>
      </div>

      <div className="gallery">
        <div className="g-main"><img src={project.images[0]} alt={project.name} /></div>
        <div className="g-side"><img src={project.images[1] || project.images[0]} alt="" /></div>
        <div className="g-side" style={{ position: 'relative' }}>
          <img src={project.images[2] || project.images[0]} alt="" />
          <div className="g-more">+{Math.max(1, project.images.length - 2)} photos</div>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 24 }}>
        <div>
          <div className="row wrap" style={{ gap: 7 }}>
            <StatusBadge status={project.status} />
            <Badge tone="gold">{project.type}</Badge>
            {dev?.verified && <Badge tone="ok" icon={<ShieldCheck size={12} />}>Verified developer</Badge>}
            <span className="xs faint">Ref {project.id} · listed {ago(project.createdAt)}</span>
          </div>
          <h1 className="detail-title" style={{ marginTop: 12 }}>{project.name}</h1>
          <div className="detail-sub row" style={{ gap: 6 }}><MapPin size={14} /> {project.area}, {project.city} · {dev?.name}</div>

          <div className="spec-row" style={{ marginTop: 20 }}>
            <div className="spec-cell"><div className="k">Price from</div><div className="v">{money(project.priceFrom, project.currency, true)}</div></div>
            <div className="spec-cell"><div className="k">Configuration</div><div className="v">{project.beds}</div></div>
            <div className="spec-cell"><div className="k">Size</div><div className="v">{project.sizeFrom.toLocaleString()} <small>sq ft</small></div></div>
            <div className="spec-cell"><div className="k">Handover</div><div className="v">{project.handover}</div></div>
          </div>

          <div style={{ marginTop: 26 }}>
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { key: 'overview', label: 'Overview' },
                { key: 'plan', label: 'Payment plan' },
                { key: 'kit', label: 'Marketing kit' },
                { key: 'location', label: 'Location' },
              ]}
            />
          </div>

          {tab === 'overview' && (
            <div className="stack" style={{ marginTop: 18 }}>
              <div>
                <h3 className="eyebrow muted">The development</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.8, color: 'var(--muted)', marginTop: 8 }}>{project.desc}</p>
              </div>
              <div>
                <h3 className="eyebrow muted">Amenities</h3>
                <div className="tag-row" style={{ marginTop: 9 }}>
                  {project.amenities.map((a) => <span key={a} className="tag">{a}</span>)}
                </div>
              </div>
              <div className="panel">
                <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  <div><div className="kpi"><div className="k">Construction stage</div><div className="v" style={{ fontSize: 16 }}>{project.stage}</div></div></div>
                  <div><div className="kpi"><div className="k">Commission offered</div><div className="v" style={{ fontSize: 16 }}>{pct(project.commission)} of sale value</div></div></div>
                  <div><div className="kpi"><div className="k">Broker interest</div><div className="v" style={{ fontSize: 16 }}>{project.applications} requests</div></div></div>
                  <div><div className="kpi"><div className="k">Response time</div><div className="v" style={{ fontSize: 16 }}>{dev?.responseHrs || 4} hrs average</div></div></div>
                </div>
              </div>
              {others > 0 && (
                <div className="inline-note">
                  <Users size={15} />
                  <span><b>{others} other broker{others > 1 ? 's are' : ' is'}</b> active on this development. Commission is protected per collaboration, but leads are yours to manage.</span>
                </div>
              )}
            </div>
          )}

          {tab === 'plan' && (
            <div style={{ marginTop: 18 }}>
              <h3 className="eyebrow muted">Developer payment plan</h3>
              <div className="panel" style={{ marginTop: 10 }}>
                <div className="panel-body">
                  {project.paymentPlan.map((step, i) => (
                    <div key={step} className="row" style={{ gap: 14, padding: '12px 0', borderBottom: i === project.paymentPlan.length - 1 ? 0 : '1px solid #eee7d9' }}>
                      <div className="avatar sm hue-1">{i + 1}</div>
                      <div className="grow b sm">{step.split(' ').slice(1).join(' ').replace(/^\w/, (c) => c.toLowerCase()) || step}</div>
                      <div className="mono">{step.match(/\d+%/)?.[0]}</div>
                    </div>
                  ))}
                  <div className="inline-note" style={{ marginTop: 14 }}>
                    <Calendar size={15} /> Payment plan is indicative and subject to the developer's sale agreement. Share the marketing kit with your client for the full schedule.
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'kit' && (
            <div style={{ marginTop: 18 }}>
              <div className="row between">
                <div>
                  <h3 className="eyebrow muted">Client-ready marketing kit</h3>
                  <p className="sm muted" style={{ marginTop: 5 }}>Generated live from this project. Branded with the developer's details and your commission.</p>
                </div>
                <button className="btn btn-sm btn-dark" onClick={() => navigate(`/kit/${project.id}`)}><Download size={13} /> Open kit</button>
              </div>
              <div className="panel" style={{ marginTop: 12 }}>
                <div className="panel-body">
                  {[
                    [project.brochure, 'Project brochure', 'PDF · 2.4 MB'],
                    [project.floorPlans, 'Floor plans', 'PDF · 1.1 MB'],
                    ['payment-plan-' + project.id + '.pdf', 'Payment plan', 'PDF · 420 KB'],
                  ].map(([name, label, meta]) => (
                    <div key={name} className="doc-row">
                      <div className="doc-ic"><FileText size={15} /></div>
                      <div className="grow"><div className="b sm">{label}</div><div className="xs muted">{meta} · {name}</div></div>
                      <button className="btn btn-sm" onClick={() => navigate(`/kit/${project.id}`)}><Download size={12} /> Open</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="inline-note" style={{ marginTop: 12 }}>
                <Sparkles size={15} /> The kit includes the commission terms so your client sees the full picture. Contact details stay masked until the developer shares them.
              </div>
            </div>
          )}

          {tab === 'location' && (
            <div style={{ marginTop: 18 }}>
              <h3 className="eyebrow muted">Location</h3>
              <div className="panel" style={{ marginTop: 10, overflow: 'hidden' }}>
                <div style={{ height: 260, background: 'linear-gradient(135deg,#e8e2d4,#d8d0bf)', position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(120,110,90,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(120,110,90,.12) 1px, transparent 1px)', backgroundSize: '38px 38px' }} />
                  <div style={{ position: 'absolute', left: '48%', top: '46%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--ink)', color: 'var(--gold-bright)', display: 'grid', placeItems: 'center', margin: '0 auto', boxShadow: '0 8px 20px rgba(0,0,0,.25)' }}><MapPin size={18} /></div>
                    <div className="b sm" style={{ marginTop: 8, background: 'var(--card)', padding: '4px 10px', borderRadius: 6, display: 'inline-block' }}>{project.area}</div>
                  </div>
                </div>
                <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div><div className="kpi"><div className="k">Community</div><div className="v" style={{ fontSize: 16 }}>{project.area}</div></div></div>
                  <div><div className="kpi"><div className="k">City</div><div className="v" style={{ fontSize: 16 }}>{project.city}</div></div></div>
                  <div><div className="kpi"><div className="k">Handover</div><div className="v" style={{ fontSize: 16 }}>{project.handover}</div></div></div>
                  <div><div className="kpi"><div className="k">Stage</div><div className="v" style={{ fontSize: 16 }}>{project.stage}</div></div></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="sticky-card">
          <div className="commission-box">
            <div className="k">Commission offered</div>
            <div className="big">{pct(project.commission).replace('%', '')}<span>%</span></div>
            <div className="xs" style={{ color: '#a8a294', marginTop: 4 }}>of the final sale value, paid by the developer</div>
            <div className="est">
              <span>Estimate on {money(project.priceFrom, project.currency, true)}</span>
              <b>{money(estimate, project.currency)}</b>
            </div>
            <div style={{ marginTop: 16 }}>
              {mine?.status === 'accepted' ? (
                <button className="btn btn-gold btn-block" onClick={() => navigate('/broker/collaborations')}>
                  <Handshake size={15} /> Open collaboration
                </button>
              ) : mine?.status === 'requested' ? (
                <button className="btn btn-block" disabled style={{ borderColor: '#3a3e46', color: '#c9c3b6' }}>
                  Request pending · {ago(mine.at)}
                </button>
              ) : (
                <button className="btn btn-gold btn-block" onClick={() => { setOpen(true); setError('') }}>
                  <Handshake size={15} /> {declined ? 'Request again' : 'Request collaboration'}
                </button>
              )}
              <div className="grid2" style={{ gap: 8, marginTop: 8 }}>
                <button className="btn btn-block" style={{ borderColor: '#3a3e46', color: '#e8e1d3', background: 'rgba(255,255,255,.04)' }} onClick={messageDev}>
                  <MessageSquare size={14} /> Message
                </button>
                <button className="btn btn-block" style={{ borderColor: '#3a3e46', color: '#e8e1d3', background: 'rgba(255,255,255,.04)' }} onClick={() => navigate(`/kit/${project.id}`)}>
                  <Download size={14} /> Kit
                </button>
              </div>
            </div>
            <div className="row" style={{ gap: 6, marginTop: 12, color: '#8d8a80' }}>
              <ShieldCheck size={12} />
              <span style={{ fontSize: 9.5, letterSpacing: '.06em', textTransform: 'uppercase', fontWeight: 700 }}>Commission confirmed in writing</span>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 14 }}>
            <div className="panel-body">
              <div className="row" style={{ gap: 10 }}>
                <div className="avatar hue-1"><Building2 size={16} /></div>
                <div className="grow">
                  <div className="b sm">{dev?.name}</div>
                  <div className="xs muted">★ {dev?.rating.toFixed(1)} · {dev?.ratingCount} reviews</div>
                </div>
                <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => navigate('/broker/discover')}><ChevronRight size={14} /></button>
              </div>
              <div className="grid2" style={{ marginTop: 12, gap: 8 }}>
                <div><div className="kpi"><div className="k">Closed deals</div><div className="v" style={{ fontSize: 16 }}>{dev?.dealsClosed}</div></div></div>
                <div><div className="kpi"><div className="k">Responds in</div><div className="v" style={{ fontSize: 16 }}>{dev?.responseHrs}h</div></div></div>
              </div>
            </div>
          </div>

          <div className="inline-note" style={{ marginTop: 12 }}>
            <ShieldCheck size={15} />
            <span>Phone numbers and emails are hidden. Use the secure chat or request a call through the developer's team.</span>
          </div>
        </aside>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Request collaboration"
        sub={`${project.name} · ${pct(project.commission)} commission`}
        footer={
          <>
            <button className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-dark" onClick={submit}><Handshake size={14} /> Send request</button>
          </>
        }
      >
        <div className="commission-box" style={{ padding: 14, marginBottom: 14 }}>
          <div className="row between">
            <span className="xs" style={{ color: '#a8a294' }}>You will earn</span>
            <span style={{ fontFamily: 'var(--mono)', color: '#fff' }}>{pct(project.commission)}</span>
          </div>
          <div className="xs" style={{ color: '#a8a294', marginTop: 6 }}>≈ {money(estimate, project.currency)} on a {money(project.priceFrom, project.currency, true)} sale</div>
        </div>
        <div className="field">
          <label>About your client</label>
          <textarea className="input" placeholder="e.g. Investor client, budget PKR 14–17 Cr, ready to visit the show apartment next week." value={message} onChange={(e) => setMessage(e.target.value)} />
          <div className="hint">Shared only with the developer's team. Do not include phone numbers or emails.</div>
        </div>
        <label className="check" style={{ marginTop: 4 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <div>I will present accurate project information and use only the approved marketing kit with my client.</div>
        </label>
        <label className="check">
          <input type="checkbox" checked={agree2} onChange={(e) => setAgree2(e.target.checked)} />
          <div>I understand all communication stays on RealtyBridge and contact details may not be exchanged.</div>
        </label>
        {error && <div className="err" style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600 }}>{error}</div>}
      </Modal>
    </div>
  )
}
