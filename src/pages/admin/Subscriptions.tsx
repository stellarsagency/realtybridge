import { useStore } from '../../store'
import { Badge, StatusBadge } from '../../components/UI'
import { Bars } from '../../components/Charts'
import { date, money } from '../../lib'

export function AdminSubscriptions() {
  const { state } = useStore()
  const devs = state.orgs.filter((o) => o.type === 'developer')
  const active = devs.filter((d) => d.status === 'active')
  const mrr = active.reduce((a, o) => a + (o.plan === 'Enterprise' ? 265000 : o.plan === 'Growth' ? 115000 : 60000), 0)
  const invoices = state.invoices
  const overdue = invoices.filter((i) => i.status === 'overdue')

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · revenue</div>
          <h1>Subscriptions.</h1>
          <div className="sub">Developer memberships and campaign billing. Brokers never pay to use the platform.</div>
        </div>
        <div className="actions"><Badge tone={overdue.length ? 'bad' : 'ok'}>{overdue.length} overdue invoices</Badge></div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div className="k">Monthly recurring revenue</div><div className="v">{money(mrr, 'PKR', true)}</div><div className="d"><span>from {active.length} developers</span></div></div>
        <div className="stat"><div className="k">Annual run rate</div><div className="v">{money(mrr * 12, 'PKR', true)}</div><div className="d"><span>subscription only</span></div></div>
        <div className="stat"><div className="k">Campaign revenue</div><div className="v">{money(state.ads.filter((a) => ['live', 'ended'].includes(a.status)).reduce((a, c) => a + c.budget, 0), 'PKR', true)}</div><div className="d"><span>committed budgets</span></div></div>
        <div className="stat"><div className="k">Overdue</div><div className="v">{money(overdue.reduce((a, i) => a + i.amount, 0), 'PKR')}</div><div className="d"><span>{overdue.length} invoices</span></div></div>
      </div>

      <div className="two-col" style={{ marginTop: 18 }}>
        <div className="panel">
          <div className="panel-head"><div><h3>Plan distribution</h3><div className="sub">Active developers</div></div></div>
          <div className="panel-body">
            <Bars items={['Starter', 'Growth', 'Enterprise'].map((p) => ({ label: p, value: active.filter((d) => d.plan === p).length }))} height={190} />
            <div className="row" style={{ gap: 24, marginTop: 14 }}>
              <div className="kpi"><div className="k">Starter</div><div className="v">{money(60000, 'PKR')}</div></div>
              <div className="kpi"><div className="k">Growth</div><div className="v">{money(115000, 'PKR')}</div></div>
              <div className="kpi"><div className="k">Enterprise</div><div className="v">{money(265000, 'PKR')}</div></div>
            </div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Developer memberships</h3></div>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Developer</th><th>Plan</th><th>Renews</th><th>Monthly</th><th>Status</th></tr></thead>
              <tbody>
                {devs.map((d) => (
                  <tr key={d.id}>
                    <td><div className="b sm">{d.name}</div><div className="xs muted">{d.city}</div></td>
                    <td><Badge tone="gold">{d.plan}</Badge></td>
                    <td className="xs muted">{d.planRenews || '—'}</td>
                    <td className="num">{money(d.plan === 'Enterprise' ? 265000 : d.plan === 'Growth' ? 115000 : 60000, 'PKR')}</td>
                    <td><StatusBadge status={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head"><h3>Invoices</h3><span className="xs faint">{invoices.length} records</span></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Invoice</th><th>Developer</th><th>Period</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id}>
                  <td className="mono xs">{i.id}</td>
                  <td className="sm">{state.orgs.find((o) => o.id === i.orgId)?.name}</td>
                  <td className="sm">{i.period}</td>
                  <td>{i.plan}</td>
                  <td className="num">{money(i.amount, 'PKR')}</td>
                  <td><Badge tone={i.status === 'paid' ? 'ok' : i.status === 'due' ? 'warn' : 'bad'}>{i.status}</Badge></td>
                  <td className="xs muted">{date(i.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
