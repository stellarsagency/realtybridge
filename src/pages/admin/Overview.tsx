import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight, BadgeCheck, Building2, Check, Flag, Megaphone, ReceiptText,
  TrendingUp, Users, Wallet, X,
} from 'lucide-react'
import { useStore } from '../../store'
import { Avatar, Badge, Stat, StatusBadge } from '../../components/UI'
import { Reveal } from '../../components/Reveal'
import { AreaChart, Bars } from '../../components/Charts'
import { useToast } from '../../components/Toast'
import { ago, date, money } from '../../lib'

export function AdminOverview() {
  const { state, org, approveOrg, rejectOrg, setAdStatus } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()

  const devs = state.orgs.filter((o) => o.type === 'developer' && o.status === 'active')
  const brokers = state.orgs.filter((o) => o.type === 'broker' && o.status === 'active')
  const live = state.projects.filter((p) => p.status === 'live')
  const pending = state.orgs.filter((o) => o.status === 'pending')
  const pendingAds = state.ads.filter((a) => a.status === 'pending')
  const openReports = state.reports.filter((r) => r.status === 'open')
  const mrr = devs.reduce((a, o) => a + (o.plan === 'Enterprise' ? 265000 : o.plan === 'Growth' ? 115000 : 60000), 0)
  const adRevenue = state.ads.filter((a) => ['live', 'ended'].includes(a.status)).reduce((a, c) => a + c.budget, 0)
  const mrrSeries = [420000, 480000, 550000, 620000, 700000, mrr]
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  const topProjects = useMemo(() => [...state.projects].sort((a, b) => b.views - a.views).slice(0, 5), [state.projects])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Platform operations · {date('2026-12-10')}</div>
          <h1>Overview.</h1>
          <div className="sub">Marketplace health, revenue and the queues that need a human decision.</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/admin/reports')}><Flag size={15} /> {openReports.length} open reports</button>
          <button className="btn btn-dark" onClick={() => navigate('/admin/approvals')}><BadgeCheck size={15} /> Review {pending.length}</button>
        </div>
      </div>

      {(pending.length > 0 || pendingAds.length > 0) && (
        <div className="focus-bar">
          <span className="focus-dot" />
          <div><b>{pending.length} partner applications</b> and <b>{pendingAds.length} campaigns</b> are waiting on a decision.</div>
          <button className="btn btn-sm" onClick={() => navigate('/admin/approvals')}>Open queues <ArrowUpRight size={12} /></button>
        </div>
      )}

      <div className="stat-grid">
        <Reveal delay={0}><Stat
          k="Verified developers"
          v={devs.length}
          note={`${state.orgs.filter((o) => o.type === 'developer' && o.status === 'pending').length} awaiting review`}
          icon={<Building2 size={15} />}
          spark={[3, 4, 4, 5, 5, 5, 5, 5]}
        /></Reveal>
        <Reveal delay={70}><Stat
          k="Verified brokers"
          v={brokers.length}
          note={`${state.orgs.filter((o) => o.type === 'broker' && o.status === 'pending').length} awaiting review`}
          icon={<Users size={15} />}
          spark={[5, 6, 7, 8, 9, 10, 10, 10]}
        /></Reveal>
        <Reveal delay={140}><Stat
          k="Live projects"
          v={live.length}
          note={`${money(live.reduce((a, p) => a + p.priceFrom, 0), 'PKR', true)} inventory`}
          icon={<Building2 size={15} />}
          spark={[4, 5, 6, 7, 8, 9, 10, 10]}
        /></Reveal>
        <Reveal delay={210}><Stat
          k="Recurring revenue"
          v={money(mrr, 'PKR', true)}
          note={`+ campaign spend ${money(adRevenue, 'PKR', true)}`}
          icon={<Wallet size={15} />}
          spark={[2, 3, 4, 5, 6, 7, 8, 8]}
        /></Reveal>
      </div>

      <Reveal delay={120}>
      <div className="two-col" style={{ marginTop: 18 }}>
        <div className="panel">
          <div className="panel-head">
            <div><h3>Recurring revenue</h3><div className="sub">Developer subscriptions · last 6 months</div></div>
            <div className="chart-legend"><span><i style={{ background: 'var(--gold)' }} /> MRR</span></div>
          </div>
          <div className="panel-body">
            <AreaChart values={mrrSeries} labels={months} height={200} />
            <div className="row" style={{ gap: 26, marginTop: 14, flexWrap: 'wrap' }}>
              <div className="kpi"><div className="k">ARPU</div><div className="v">{money(Math.round(mrr / Math.max(1, devs.length)), 'PKR')}</div></div>
              <div className="kpi"><div className="k">Growth</div><div className="v">+18.4%</div></div>
              <div className="kpi"><div className="k">Renewal rate</div><div className="v">96%</div></div>
              <div className="kpi"><div className="k">Overdue</div><div className="v">{state.invoices.filter((i) => i.status === 'overdue').length}</div></div>
            </div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><div><h3>Plan mix</h3><div className="sub">Active developers</div></div></div>
          <div className="panel-body">
            <Bars items={['Starter', 'Growth', 'Enterprise'].map((p) => ({ label: p, value: devs.filter((d) => d.plan === p).length }))} height={190} />
            <div className="col" style={{ gap: 6, marginTop: 12 }}>
              {['Starter', 'Growth', 'Enterprise'].map((p) => (
                <div key={p} className="row between xs"><span className="muted">{p} · {money(p === 'Enterprise' ? 265000 : p === 'Growth' ? 115000 : 60000, 'PKR')}/mo</span><b>{devs.filter((d) => d.plan === p).length} developer{devs.filter((d) => d.plan === p).length === 1 ? '' : 's'}</b></div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </Reveal>

      <div className="section-head"><h2>Queues</h2><span className="xs faint">Oldest first</span></div>
      <Reveal delay={60}>
      <div className="three-col">
        <div className="panel">
          <div className="panel-head"><div><h3>Partner approvals</h3><div className="sub">{pending.length} waiting</div></div><button className="link xs" onClick={() => navigate('/admin/approvals')}>Open</button></div>
          <div className="panel-body" style={{ padding: 0 }}>
            {pending.length === 0 && <div className="empty" style={{ padding: 24 }}><h3>Queue clear</h3></div>}
            {pending.slice(0, 4).map((o) => (
              <div key={o.id} style={{ padding: '12px 16px', borderBottom: '1px solid #eee7d9' }}>
                <div className="row" style={{ gap: 9 }}>
                  <Avatar name={o.name} hue={o.hue} size="sm" />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="b sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.name}</div>
                    <div className="xs muted">{o.type} · {o.city} · {ago(o.submitted || o.joined)}</div>
                  </div>
                  <button className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => { approveOrg(o.id); push(`${o.name} approved.`) }}><Check size={12} /></button>
                  <button className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => { rejectOrg(o.id, 'Documents could not be verified.'); push(`${o.name} rejected.`) }}><X size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><h3>Campaign review</h3><div className="sub">{pendingAds.length} waiting</div></div><button className="link xs" onClick={() => navigate('/admin/ads')}>Open</button></div>
          <div className="panel-body" style={{ padding: 0 }}>
            {pendingAds.length === 0 && <div className="empty" style={{ padding: 24 }}><h3>Queue clear</h3></div>}
            {pendingAds.map((a) => (
              <div key={a.id} style={{ padding: '12px 16px', borderBottom: '1px solid #eee7d9' }}>
                <div className="row" style={{ gap: 9 }}>
                  <div className="doc-ic" style={{ width: 30, height: 30 }}><Megaphone size={13} /></div>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="b sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                    <div className="xs muted">{org(a.devId)?.name} · {a.type}</div>
                  </div>
                  <button className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => { setAdStatus(a.id, 'live'); push('Campaign approved.') }}><Check size={12} /></button>
                  <button className="icon-btn" style={{ width: 26, height: 26 }} onClick={() => { setAdStatus(a.id, 'rejected', 'Claims require substantiation.'); push('Campaign rejected.') }}><X size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><div><h3>Open reports</h3><div className="sub">{openReports.length} unresolved</div></div><button className="link xs" onClick={() => navigate('/admin/reports')}>Open</button></div>
          <div className="panel-body" style={{ padding: 0 }}>
            {openReports.length === 0 && <div className="empty" style={{ padding: 24 }}><h3>Queue clear</h3></div>}
            {openReports.map((r) => (
              <div key={r.id} style={{ padding: '12px 16px', borderBottom: '1px solid #eee7d9' }}>
                <div className="row" style={{ gap: 9 }}>
                  <div className="doc-ic" style={{ width: 30, height: 30, background: 'var(--red-wash)', color: 'var(--red)' }}><Flag size={13} /></div>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="b sm">{r.kind} · {r.target}</div>
                    <div className="xs muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</div>
                  </div>
                  <span className="xs faint">{ago(r.at)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </Reveal>

      <Reveal delay={80}>
      <div className="two-col" style={{ marginTop: 4 }}>
        <div>
          <div className="section-head"><h2>Most viewed inventory</h2><button className="link xs" onClick={() => navigate('/admin/users')}>All users</button></div>
          <div className="panel">
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Project</th><th>Developer</th><th>Commission</th><th>Views</th><th>Requests</th></tr></thead>
                <tbody>
                  {topProjects.map((p) => (
                    <tr key={p.id}>
                      <td><div className="b sm">{p.name}</div><div className="xs muted">{p.area}</div></td>
                      <td className="sm muted">{org(p.devId)?.name}</td>
                      <td><span className="badge gold">{p.commission}%</span></td>
                      <td className="num">{p.views.toLocaleString()}</td>
                      <td className="num">{p.applications}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div>
          <div className="section-head"><h2>Recent activity</h2><span className="xs faint">Audit trail</span></div>
          <div className="panel">
            <div className="panel-body">
              <ul className="timeline">
                {state.audit.slice(0, 7).map((a) => (
                  <li key={a.id}><b>{a.actor}</b> {a.action.toLowerCase()} · <span className="faint">{a.object}</span><div className="xs faint">{ago(a.at)}</div></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      </Reveal>
    </div>
  )
}
