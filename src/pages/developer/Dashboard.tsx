import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight, Building2, Calendar, Check, Handshake, Inbox, Megaphone,
  MessageSquare, Star, TrendingUp, Users, Wallet, X,
} from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Empty, Stat, StatusBadge } from '../../components/UI'
import { Reveal } from '../../components/Reveal'
import { AreaChart, Bars, Progress } from '../../components/Charts'
import { useToast } from '../../components/Toast'
import { ago, money, pct } from '../../lib'

const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']

export function DeveloperDashboard() {
  const { state, session, org, respond } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const me = org()
  const projects = state.projects.filter((p) => p.devId === session?.orgId)
  const live = projects.filter((p) => p.status === 'live')
  const apps = state.applications.filter((a) => projects.some((p) => p.id === a.projectId))
  const pending = apps.filter((a) => a.status === 'requested')
  const accepted = apps.filter((a) => a.status === 'accepted')
  const myAds = state.ads.filter((a) => a.devId === session?.orgId)
  const liveAds = myAds.filter((a) => a.status === 'live')
  const impressions = liveAds.reduce((a, c) => a + c.impressions, 0)
  const clicks = liveAds.reduce((a, c) => a + c.clicks, 0)

  const appSeries = useMemo(() => {
    const base = [2, 3, 5, 4, 7, 9, 8, 11]
    return base
  }, [])

  const topBrokers = useMemo(() => {
    const ids = Array.from(new Set(apps.map((a) => a.brokerId)))
    return ids.map((id) => org(id)).filter(Boolean).sort((a, b) => (b!.rating - a!.rating)).slice(0, 4)
  }, [apps, state.orgs])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">{me?.plan} developer · {me?.areas?.[0] || me?.city}</div>
          <h1>Good morning, {session?.name.split(' ')[0]}.</h1>
          <div className="sub">
            {pending.length ? `${pending.length} broker request${pending.length > 1 ? 's' : ''} waiting for your response.` : 'Your portfolio is in good shape.'}
          </div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/developer/ads')}><Megaphone size={15} /> New campaign</button>
          <button className="btn btn-dark" onClick={() => navigate('/developer/projects/new')}>Add project <ArrowUpRight size={14} /></button>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="focus-bar">
          <span className="focus-dot" />
          <div><b>{pending.length} broker request{pending.length > 1 ? 's' : ''} waiting</b> — oldest {ago(pending[0].at)}. Review before the interest cools.</div>
          <button className="btn btn-sm" onClick={() => navigate('/developer/requests')}>Review requests <ArrowUpRight size={12} /></button>
        </div>
      )}

      <div className="stat-grid">
        <Reveal delay={0}><Stat
          k="Live projects"
          v={<>{live.length} <small>of {projects.length}</small></>}
          note={`${projects.filter((p) => p.status === 'pending').length} in review`}
          icon={<Building2 size={15} />}
          spark={[2, 2, 3, 3, 3, 4, 4, 4]}
        /></Reveal>
        <Reveal delay={70}><Stat
          k="Broker requests"
          v={pending.length}
          note={`${accepted.length} active collaborations`}
          icon={<Inbox size={15} />}
          spark={[1, 2, 1, 3, 2, 4, 3, 5]}
        /></Reveal>
        <Reveal delay={140}><Stat
          k="Commission exposure"
          v={money(live.reduce((a, p) => a + p.priceFrom * p.commission / 100, 0), 'PKR', true)}
          note="on entry prices across live stock"
          icon={<Wallet size={15} />}
          spark={[3, 4, 3, 5, 4, 6, 5, 7]}
        /></Reveal>
        <Reveal delay={210}><Stat
          k="Campaign reach"
          v={impressions.toLocaleString()}
          note={`${clicks.toLocaleString()} clicks · ${((clicks / Math.max(1, impressions)) * 100).toFixed(1)}% CTR`}
          icon={<Megaphone size={15} />}
          spark={[10, 14, 18, 24, 30, 36, 42, 48]}
        /></Reveal>
      </div>

      <Reveal delay={120}>
      <div className="two-col" style={{ marginTop: 18 }}>
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Broker applications</h3>
              <div className="sub">Last 8 weeks · across all live projects</div>
            </div>
            <div className="chart-legend"><span><i style={{ background: 'var(--gold)' }} /> Applications</span></div>
          </div>
          <div className="panel-body">
            <AreaChart values={appSeries} labels={WEEKS} height={190} />
            <div className="row" style={{ marginTop: 14, gap: 22, flexWrap: 'wrap' }}>
              <div className="kpi"><div className="k">Conversion</div><div className="v">64%</div></div>
              <div className="kpi"><div className="k">Avg. response</div><div className="v">4.2h</div></div>
              <div className="kpi"><div className="k">Brokers reached</div><div className="v">{new Set(apps.map((a) => a.brokerId)).size}</div></div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div><h3>Commission by project</h3><div className="sub">Published rate</div></div>
          </div>
          <div className="panel-body">
            <Bars items={live.slice(0, 5).map((p) => ({ label: p.name.split(' ').slice(-1)[0], value: p.commission }))} height={190} />
            <div className="xs faint" style={{ marginTop: 8 }}>Percentage of final sale value, paid by the developer on completion.</div>
          </div>
        </div>
      </div>
      </Reveal>

      <div className="section-head">
        <h2>Needs your response</h2>
        <span className="link" onClick={() => navigate('/developer/requests')}>See all requests</span>
      </div>
      <Reveal delay={60}>
      <div className="panel">
        {pending.length === 0 && <Empty icon={<Inbox size={20} />} title="No pending requests" text="New broker applications will appear here." />}
        {pending.slice(0, 3).map((app) => {
          const broker = org(app.brokerId)
          const project = projects.find((p) => p.id === app.projectId)
          if (!project) return null
          return (
            <div key={app.id} style={{ padding: 16, borderBottom: '1px solid #eee7d9' }}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <Avatar name={broker?.name || ''} hue={broker?.hue || 0} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row between wrap">
                    <div className="b">{broker?.name} {broker?.kind === 'company' && <span className="xs muted">· {broker.size} agents</span>}</div>
                    <Badge tone="warn">{ago(app.at)}</Badge>
                  </div>
                  <div className="xs muted" style={{ marginTop: 2 }}>★ {broker?.rating.toFixed(1)} · {broker?.dealsClosed} closed deals · {broker?.city}</div>
                  <div className="sm" style={{ marginTop: 7 }}><b>{project.name}</b> · {pct(project.commission)} commission · {money(project.priceFrom, project.currency, true)}</div>
                  <div className="xs muted" style={{ marginTop: 4, maxWidth: 620 }}>“{app.message}”</div>
                </div>
                <div className="col" style={{ gap: 6, minWidth: 130 }}>
                  <button className="btn btn-sm btn-ok" style={{ background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' }} onClick={() => { respond(app.id, true); push('Collaboration accepted.') }}>
                    <Check size={12} /> Accept
                  </button>
                  <button className="btn btn-sm" onClick={() => { respond(app.id, false); push('Request declined.') }}>
                    <X size={12} /> Decline
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      </Reveal>

      <Reveal delay={80}>
      <div className="two-col" style={{ marginTop: 8 }}>
        <div>
          <div className="section-head"><h2>Recent broker activity</h2></div>
          <div className="panel">
            <div className="panel-body tight">
              {accepted.slice(0, 4).map((app) => {
                const broker = org(app.brokerId)
                const project = state.projects.find((p) => p.id === app.projectId)
                return (
                  <div key={app.id} className="row" style={{ padding: '12px 18px', borderBottom: '1px solid #eee7d9', gap: 11 }}>
                    <Avatar name={broker?.name || ''} hue={broker?.hue || 0} size="sm" />
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="sm"><b>{broker?.name}</b> is working {project?.name}</div>
                      <div className="xs faint">{ago(app.updatedAt)}</div>
                    </div>
                    <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => navigate('/developer/messages')}><MessageSquare size={13} /></button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <div>
          <div className="section-head"><h2>Top-rated brokers</h2></div>
          <div className="panel">
            <div className="panel-body tight">
              {topBrokers.map((b, i) => (
                <div key={b!.id} className="row" style={{ padding: '11px 18px', borderBottom: '1px solid #eee7d9', gap: 10 }}>
                  <span className="mono xs faint" style={{ width: 14 }}>{i + 1}</span>
                  <Avatar name={b!.name} hue={b!.hue} size="sm" />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="sm b">{b!.name}</div>
                    <div className="xs muted">{b!.city} · {b!.dealsClosed} deals</div>
                  </div>
                  <span className="badge warn">★ {b!.rating.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </Reveal>
    </div>
  )
}
