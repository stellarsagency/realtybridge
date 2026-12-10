import { Check, CreditCard, Download, ReceiptText, ShieldCheck } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { date, money } from '../../lib'
import type { Plan } from '../../types'

export function DeveloperBilling() {
  const { state, session, org, changePlan } = useStore()
  const { push } = useToast()
  const me = org()
  const plan = me?.plan || 'Growth'
  const invoices = state.invoices.filter((i) => i.orgId === session?.orgId)
  const paid = invoices.filter((i) => i.status === 'paid').reduce((a, c) => a + c.amount, 0)

  const select = (p: Plan) => {
    changePlan(p)
    push(`Plan changed to ${p}. A new invoice will be issued at the next billing date.`)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Developer workspace · subscription</div>
          <h1>Billing.</h1>
          <div className="sub">One monthly membership. No per-deal fee, no commission split — campaign spend is billed separately.</div>
        </div>
        <div className="actions"><Badge tone="ok" icon={<ShieldCheck size={12} />}>Account in good standing</Badge></div>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h3>Your plan</h3><Badge tone="gold">{plan}</Badge></div>
            <div className="panel-body">
              <div className="row wrap" style={{ gap: 24 }}>
                <div className="kpi"><div className="k">Monthly</div><div className="v">{money(plan === 'Enterprise' ? 265000 : plan === 'Growth' ? 115000 : 60000, 'PKR')}</div></div>
                <div className="kpi"><div className="k">Renews</div><div className="v">{me?.planRenews || '—'}</div></div>
                <div className="kpi"><div className="k">Paid to date</div><div className="v">{money(paid, 'PKR', true)}</div></div>
                <div className="kpi"><div className="k">Live projects</div><div className="v">{state.projects.filter((p) => p.devId === session?.orgId && p.status === 'live').length}</div></div>
              </div>
            </div>
          </div>

          <div>
            <div className="section-head" style={{ marginTop: 4 }}><h2>Change plan</h2><span className="xs faint">Upgrade or downgrade any time</span></div>
            <div className="plan-grid">
              {state.settings.plans.map((p) => (
                <div key={p.name} className={`plan ${p.name === plan ? 'current' : ''}`}>
                  {p.name === plan && <span className="badge gold current-tag">Current</span>}
                  <div className="n">{p.name}</div>
                  <div className="p">{money(p.price, 'PKR')} <span>/ month</span></div>
                  <div className="xs muted" style={{ marginTop: 4 }}>{p.listings}</div>
                  <ul>
                    {p.features.map((f) => <li key={f}><Check size={13} /> {f}</li>)}
                  </ul>
                  <button className={`btn btn-block ${p.name === plan ? '' : 'btn-dark'}`} style={{ marginTop: 16 }} disabled={p.name === plan} onClick={() => select(p.name)}>
                    {p.name === plan ? 'Active plan' : `Switch to ${p.name}`}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Invoices</h3><span className="xs faint">{invoices.length} records</span></div>
            {invoices.length === 0 ? <Empty icon={<ReceiptText size={20} />} title="No invoices yet" /> : (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead><tr><th>Invoice</th><th>Period</th><th>Plan</th><th>Amount</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {invoices.map((i) => (
                      <tr key={i.id}>
                        <td className="mono">{i.id}</td>
                        <td>{i.period}</td>
                        <td>{i.plan}</td>
                        <td className="num">{money(i.amount, 'PKR')}</td>
                        <td><Badge tone={i.status === 'paid' ? 'ok' : i.status === 'due' ? 'warn' : 'bad'}>{i.status}</Badge></td>
                        <td style={{ textAlign: 'right' }}><button className="btn btn-sm btn-ghost" onClick={() => push('Invoice download started (demo).')}><Download size={13} /> PDF</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <aside className="sticky-card">
          <div className="panel">
            <div className="panel-head"><h3>Payment method</h3></div>
            <div className="panel-body">
              <div className="row" style={{ gap: 10 }}>
                <div className="doc-ic"><CreditCard size={16} /></div>
                <div className="grow">
                  <div className="b sm">Visa ending 4242</div>
                  <div className="xs muted">Expires 08 / 2029 · default</div>
                </div>
                <Badge tone="ok">Active</Badge>
              </div>
              <button className="btn btn-block" style={{ marginTop: 12 }} onClick={() => push('Card update flow would open here (demo).')}>Update card</button>
            </div>
          </div>
          <div className="panel" style={{ marginTop: 12 }}>
            <div className="panel-body">
              <div className="eyebrow muted">Billing contact</div>
              <div className="b sm" style={{ marginTop: 7 }}>{me?.rep}</div>
              <div className="xs muted">{me?.email}</div>
              <div className="xs muted">VAT registered · TRN 100XXXXXXXXX</div>
              <button className="btn btn-sm btn-block" style={{ marginTop: 10 }} onClick={() => push('Billing details editor would open here (demo).')}>Edit details</button>
            </div>
          </div>
          <div className="inline-note" style={{ marginTop: 12 }}><ShieldCheck size={14} /> This is a demo. No card is charged and invoices are illustrative.</div>
          <div className="panel" style={{ marginTop: 12 }}>
            <div className="panel-body">
              <div className="xs faint">Next invoice</div>
              <div className="row between" style={{ marginTop: 4 }}>
                <span className="serif" style={{ fontSize: 22 }}>{money(plan === 'Enterprise' ? 265000 : plan === 'Growth' ? 115000 : 60000, 'PKR')}</span>
                <span className="xs muted">{date(me?.planRenews || '2027-01-01')}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
