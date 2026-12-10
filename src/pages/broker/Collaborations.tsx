import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Building2, Clock, Handshake, MapPin, MessageSquare, Star, Wallet } from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Empty, Modal, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { ago, money, pct } from '../../lib'

export function Collaborations() {
  const { state, session, org, startThread, rate } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('all')
  const [rating, setRating] = useState<string | null>(null)
  const [stars, setStars] = useState(5)
  const [comment, setComment] = useState('')

  const mine = state.applications.filter((a) => a.brokerId === session?.orgId)
  const counts = {
    all: mine.length,
    requested: mine.filter((a) => a.status === 'requested').length,
    accepted: mine.filter((a) => a.status === 'accepted').length,
    closed: mine.filter((a) => a.status === 'closed').length,
  }
  const rows = mine.filter((a) => tab === 'all' || a.status === tab)
  const target = mine.find((a) => a.id === rating)
  const targetProject = state.projects.find((p) => p.id === target?.projectId)
  const targetDev = targetProject ? org(targetProject.devId) : undefined

  const submitRating = () => {
    if (!target || !targetProject) return
    rate(targetProject.devId, stars, comment.trim(), target.projectId, target.id)
    setRating(null)
    setComment('')
    push('Rating submitted — thank you.')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Broker workspace</div>
          <h1>Collaborations.</h1>
          <div className="sub">Every developer relationship, from the first request to a closed sale — with the commission recorded in writing.</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/broker/discover')}><MapPin size={15} /> Find inventory</button>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 20 }}>
        <div className="stat"><div className="k">Total collaborations</div><div className="v">{mine.length}</div><div className="d"><span>across {new Set(mine.map((a) => state.projects.find((p) => p.id === a.projectId)?.devId)).size} developers</span></div></div>
        <div className="stat"><div className="k">Accepted</div><div className="v">{counts.accepted}</div><div className="d"><span>you can introduce clients now</span></div></div>
        <div className="stat"><div className="k">Pending requests</div><div className="v">{counts.requested}</div><div className="d"><span>awaiting developer response</span></div></div>
        <div className="stat"><div className="k">Closed deals</div><div className="v">{counts.closed}</div><div className="d"><span>commission settled</span></div></div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { key: 'all', label: 'All', count: counts.all },
              { key: 'requested', label: 'Requested', count: counts.requested },
              { key: 'accepted', label: 'Accepted', count: counts.accepted },
              { key: 'closed', label: 'Closed', count: counts.closed },
            ]}
          />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<Handshake size={20} />} title="No collaborations here" text="Request access to a development from Discover to start." action={<button className="btn btn-dark btn-sm" onClick={() => navigate('/broker/discover')}>Browse inventory</button>} />}
          {rows.map((app) => {
            const p = state.projects.find((x) => x.id === app.projectId)
            if (!p) return null
            const dev = org(p.devId)
            return (
              <div key={app.id} className="panel" style={{ marginBottom: 10, boxShadow: 'none' }}>
                <div className="panel-body" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', flex: 'none', background: 'var(--paper-deep)' }}>
                    <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div className="grow" style={{ minWidth: 220 }}>
                    <div className="row wrap" style={{ gap: 7 }}>
                      <StatusBadge status={app.status} />
                      <span className="badge gold">{pct(p.commission)} commission</span>
                      <span className="xs faint">Requested {ago(app.at)}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 19, marginTop: 7 }}>{p.name}</div>
                    <div className="row xs muted" style={{ gap: 5, marginTop: 3 }}><Building2 size={12} /> {dev?.name} · {p.area}</div>
                    <div className="xs muted" style={{ marginTop: 7, maxWidth: 560, lineHeight: 1.5 }}>“{app.message}”</div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 130 }}>
                    <div className="xs faint">Est. commission</div>
                    <div className="mono b" style={{ fontSize: 14 }}>{money(p.priceFrom * p.commission / 100, p.currency)}</div>
                    <div className="xs muted" style={{ marginTop: 2 }}>on {money(p.priceFrom, p.currency, true)}</div>
                  </div>
                  <div className="col" style={{ gap: 7, minWidth: 150 }}>
                    <button className="btn btn-sm" onClick={() => navigate(`/broker/projects/${p.id}`)}>
                      View development <ArrowUpRight size={12} />
                    </button>
                    {app.status !== 'requested' && (
                      <button className="btn btn-sm" onClick={() => {
                        const tid = startThread(p.devId, p.id)
                        navigate(`/broker/messages?t=${tid}`)
                      }}><MessageSquare size={12} /> Message</button>
                    )}
                    {app.status === 'closed' && app.ratingOpen && !app.rated && (
                      <button className="btn btn-sm btn-soft" onClick={() => { setRating(app.id); setStars(5); setComment('') }}>
                        <Star size={12} /> Rate developer
                      </button>
                    )}
                    {app.status === 'closed' && app.rated && <div className="xs faint center">Rated ✓</div>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Modal
        open={!!rating}
        onClose={() => setRating(null)}
        title={`Rate ${targetDev?.name || 'developer'}`}
        sub={targetProject ? `${targetProject.name} · verified collaboration` : undefined}
        footer={
          <>
            <button className="btn" onClick={() => setRating(null)}>Cancel</button>
            <button className="btn btn-dark" onClick={submitRating}>Submit rating</button>
          </>
        }
      >
        <div className="row" style={{ justifyContent: 'center', gap: 8, padding: '6px 0 16px' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setStars(n)} style={{ border: 0, background: 'none', color: n <= stars ? 'var(--gold)' : '#ddd4c2' }}>
              <Star size={30} fill={n <= stars ? 'var(--gold)' : 'none'} />
            </button>
          ))}
        </div>
        <div className="field">
          <label>Comment (optional)</label>
          <textarea className="input" placeholder="How was the collaboration?" value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <div className="inline-note"><Clock size={15} /> Ratings are only open after a closed collaboration and can be submitted once.</div>
      </Modal>
    </div>
  )
}
