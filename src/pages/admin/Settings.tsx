import { useState } from 'react'
import { Check, Save, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Field } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { money } from '../../lib'

export function AdminSettings() {
  const { state } = useStore()
  const { push } = useToast()
  const [cap, setCap] = useState(String(state.settings.commissionCap))
  const [campaignReview, setCampaignReview] = useState(true)
  const [twoPerson, setTwoPerson] = useState(true)
  const [mask, setMask] = useState(true)
  const [priceBasis, setPriceBasis] = useState(true)

  const save = () => push('Platform settings saved.')

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · configuration</div>
          <h1>Platform settings.</h1>
          <div className="sub">Commission limits, moderation rules and subscription plans. Changes apply to new activity only.</div>
        </div>
        <div className="actions"><button className="btn btn-dark" onClick={save}><Save size={15} /> Save settings</button></div>
      </div>

      <div className="two-col">
        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h3>Commission policy</h3><Badge tone="gold">Marketplace</Badge></div>
            <div className="panel-body">
              <Field label="Maximum commission a developer can publish (%)" hint="Applies to all new and edited projects. Existing published rates above the cap are flagged for review.">
                <input className="input" type="number" value={cap} onChange={(e) => setCap(e.target.value)} style={{ maxWidth: 180 }} />
              </Field>
              <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Require a price basis</div><div className="xs muted">Total / per unit / from-price must be selected</div></div>
                <button className={`switch ${priceBasis ? 'on' : ''}`} onClick={() => setPriceBasis(!priceBasis)} />
              </div>
              <div className="row between" style={{ padding: '12px 0' }}>
                <div><div className="b sm">Commission shown before applying</div><div className="xs muted">Brokers always see the rate on the project card</div></div>
                <span className="badge ok">Always on</span>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Moderation</h3><ShieldCheck size={15} style={{ color: 'var(--gold)' }} /></div>
            <div className="panel-body">
              <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Review every campaign</div><div className="xs muted">Banner, popup, event and webinar creatives</div></div>
                <button className={`switch ${campaignReview ? 'on' : ''}`} onClick={() => setCampaignReview(!campaignReview)} />
              </div>
              <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid #eee7d9' }}>
                <div><div className="b sm">Two-person partner approval</div><div className="xs muted">High-risk accounts require a second reviewer</div></div>
                <button className={`switch ${twoPerson ? 'on' : ''}`} onClick={() => setTwoPerson(!twoPerson)} />
              </div>
              <div className="row between" style={{ padding: '12px 0' }}>
                <div><div className="b sm">Contact masking in chat</div><div className="xs muted">Block phone numbers, emails and links</div></div>
                <button className={`switch ${mask ? 'on' : ''}`} onClick={() => setMask(!mask)} />
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Categories</h3></div>
            <div className="panel-body">
              <div className="tag-row">{state.settings.categories.map((c) => <span key={c} className="tag">{c}</span>)}</div>
              <div className="xs faint" style={{ marginTop: 10 }}>Categories are fixed for the pilot. New categories require a product change.</div>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h3>Subscription plans</h3><SlidersHorizontal size={15} style={{ color: 'var(--gold)' }} /></div>
            <div className="panel-body">
              {state.settings.plans.map((p) => (
                <div key={p.name} style={{ padding: '10px 0', borderBottom: '1px solid #eee7d9' }}>
                  <div className="row between">
                    <div className="b sm">{p.name}</div>
                    <div className="mono">{money(p.price, 'PKR')}<span className="xs faint">/mo</span></div>
                  </div>
                  <div className="xs muted" style={{ marginTop: 2 }}>{p.listings}</div>
                </div>
              ))}
              <div className="inline-note" style={{ marginTop: 12 }}>Plan limits are enforced at project creation. Campaign budgets are billed separately.</div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Get started checklist</h3></div>
            <div className="panel-body">
              {[
                'Verified developer accounts',
                'Commission cap enforced',
                'Campaign moderation enabled',
                'Contact masking enabled',
                'Audit logging enabled',
              ].map((t) => (
                <div key={t} className="row" style={{ gap: 8, padding: '6px 0' }}>
                  <Check size={14} style={{ color: 'var(--green)' }} />
                  <span className="sm">{t}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-body">
              <div className="eyebrow muted">Demo note</div>
              <div className="xs muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
                This prototype uses seeded data and browser storage. Settings here are illustrative — the production build will persist them per environment with full audit logging.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
