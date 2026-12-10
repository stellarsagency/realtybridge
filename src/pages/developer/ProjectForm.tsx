import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ImagePlus, Save, Send, Sparkles, X } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Field, Select } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { money, pct } from '../../lib'
import type { ProjectType } from '../../types'

const STOCK: Record<string, string[]> = {
  'Off-plan': ['1611577810610-642f8ac05c32', '1722502831677-74729ac2eb78', '1524234599372-a5bd0194758d', '1544092683-c0c9ebb368e5'],
  Residential: ['1613977257363-707ba9348227', '1706808849780-7a04fbac83ef', '1602343168117-bb8ffe3e2e9f', '164088099600006-c166edb0ba5e'],
  Commercial: ['1580674684081-7617fbf3d745', '1596708896695-6b74d6baf6c0', '1604046692684-1d2d588432dd'],
  Land: ['1777268209440-296c2bb6facf', '1640877268187-2fa6b2ed7a5f'],
}
const IMG = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=70`

type Form = {
  name: string
  type: ProjectType
  area: string
  stage: string
  handover: string
  commission: string
  priceFrom: string
  priceTo: string
  sizeFrom: string
  sizeTo: string
  beds: string
  desc: string
  amenities: string
  plan1: string
  plan2: string
  plan3: string
  img1: string
  img2: string
  img3: string
  brochure: string
  floorPlans: string
}

export function ProjectForm() {
  const { id } = useParams()
  const { state, session, createProject, updateProject, org } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const existing = state.projects.find((p) => p.id === id)
  const me = org()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState<Form>(() => existing ? {
    name: existing.name, type: existing.type, area: existing.area, stage: existing.stage, handover: existing.handover,
    commission: String(existing.commission), priceFrom: String(existing.priceFrom), priceTo: String(existing.priceTo),
    sizeFrom: String(existing.sizeFrom), sizeTo: String(existing.sizeTo), beds: existing.beds, desc: existing.desc,
    amenities: existing.amenities.join(', '), plan1: existing.paymentPlan[0] || '', plan2: existing.paymentPlan[1] || '', plan3: existing.paymentPlan[2] || '',
    img1: existing.images[0] || '', img2: existing.images[1] || '', img3: existing.images[2] || '',
    brochure: existing.brochure, floorPlans: existing.floorPlans,
  } : {
    name: '', type: 'Off-plan', area: '', stage: 'Under construction', handover: '', commission: '2',
    priceFrom: '', priceTo: '', sizeFrom: '', sizeTo: '', beds: '1–3 bed', desc: '', amenities: '',
    plan1: '20% on booking', plan2: '40% during construction', plan3: '40% on handover',
    img1: '', img2: '', img3: '', brochure: '', floorPlans: '',
  })

  const set = (k: keyof Form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => { const c = { ...e }; delete c[k]; return c })
  }

  const commission = Number(form.commission) || 0
  const from = Number(form.priceFrom) || 0
  const estimate = from * commission / 100
  const cap = state.settings.commissionCap

  const stock = useMemo(() => STOCK[form.type] || STOCK['Off-plan'], [form.type])

  const applyStock = () => {
    setForm((f) => ({ ...f, img1: f.img1 || IMG(stock[0]), img2: f.img2 || IMG(stock[1]), img3: f.img3 || IMG(stock[2]) }))
  }

  const validate = (publishing: boolean) => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.area.trim()) e.area = 'Required'
    if (!(commission > 0 && commission <= cap)) e.commission = `Enter a commission between 0.25% and ${cap}%`
    if (!(from > 0)) e.priceFrom = 'Enter the entry price'
    if (!(Number(form.sizeFrom) > 0)) e.sizeFrom = 'Enter the size'
    if (publishing && form.desc.trim().length < 40) e.desc = 'Add at least 40 characters so brokers understand the project'
    if (publishing && !form.img1.trim()) e.img1 = 'Add at least one image URL'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = (mode: 'draft' | 'live') => {
    if (!validate(mode === 'live')) { push('Please complete the highlighted fields.', 'err'); return }
    const images = [form.img1, form.img2, form.img3].filter(Boolean)
    const payload = {
      devId: session?.orgId || 'D1',
      name: form.name.trim(),
      type: form.type,
      area: form.area.trim(),
      city: 'Dubai',
      stage: form.stage,
      handover: form.handover || 'TBC',
      commission,
      priceFrom: from,
      priceTo: Number(form.priceTo) || from,
      currency: 'PKR',
      sizeFrom: Number(form.sizeFrom),
      sizeTo: Number(form.sizeTo) || Number(form.sizeFrom),
      beds: form.beds,
      desc: form.desc.trim(),
      amenities: form.amenities.split(',').map((x) => x.trim()).filter(Boolean),
      images: images.length ? images : stock.slice(0, 3).map(IMG),
      status: mode,
      paymentPlan: [form.plan1, form.plan2, form.plan3].filter(Boolean),
      brochure: form.brochure || `${form.name.toLowerCase().replace(/\s+/g, '-')}-brochure.pdf`,
      floorPlans: form.floorPlans || `${form.name.toLowerCase().replace(/\s+/g, '-')}-plans.pdf`,
    } as const

    if (existing) {
      updateProject(existing.id, payload as never)
      push(mode === 'draft' ? 'Draft saved.' : 'Project published to verified brokers.')
    } else {
      createProject(payload as never)
      push(mode === 'draft' ? 'Draft saved.' : 'Project published to verified brokers.')
    }
    navigate('/developer/projects')
  }

  const status = existing?.status

  return (
    <div className="page">
      <div className="row between" style={{ marginBottom: 16 }}>
        <button className="btn btn-sm btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back to projects</button>
        {status && <Badge tone={status === 'live' ? 'ok' : status === 'paused' ? 'mute' : 'warn'}>{status === 'live' ? 'Live to brokers' : status}</Badge>}
      </div>

      <div className="page-head">
        <div>
          <div className="eyebrow">{existing ? 'Edit development' : 'New development'}</div>
          <h1>{existing ? existing.name : 'Publish a project.'}</h1>
          <div className="sub">The commission you set here is what every verified broker sees before they apply.</div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h3>Development details</h3></div>
            <div className="panel-body">
              <div className="field">
                <label>Project name</label>
                <input className={`input ${errors.name ? 'invalid' : ''}`} placeholder="e.g. Palm Crest Marina Residences" value={form.name} onChange={(e) => set('name', e.target.value)} />
                {errors.name && <div className="err">{errors.name}</div>}
              </div>
              <div className="grid2" style={{ marginTop: 12 }}>
                <Field label="Category">
                  <Select value={form.type} onChange={(v) => set('type', v)}>
                    {['Off-plan', 'Residential', 'Commercial', 'Land'].map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field label="Community / area">
                  <input className={`input ${errors.area ? 'invalid' : ''}`} placeholder="Dubai Marina" value={form.area} onChange={(e) => set('area', e.target.value)} />
                  {errors.area && <div className="err">{errors.area}</div>}
                </Field>
                <Field label="Construction stage">
                  <Select value={form.stage} onChange={(v) => set('stage', v)}>
                    {['Launching', 'Under construction', 'Ready', 'Plots available', 'Design'].map((s) => <option key={s}>{s}</option>)}
                  </Select>
                </Field>
                <Field label="Handover">
                  <input className="input" placeholder="Q4 2028" value={form.handover} onChange={(e) => set('handover', e.target.value)} />
                </Field>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Pricing & commission</h3><span className="xs faint">Shown to brokers</span></div>
            <div className="panel-body">
              <div className="grid2">
                <Field label="Commission offered (%)" hint={`Between 0.25% and ${cap}%. Paid by you on completion.`} error={errors.commission}>
                  <div style={{ position: 'relative' }}>
                    <input className={`input ${errors.commission ? 'invalid' : ''}`} type="number" step="0.25" min="0.25" max={cap} value={form.commission} onChange={(e) => set('commission', e.target.value)} style={{ paddingRight: 30 }} />
                    <span style={{ position: 'absolute', right: 12, top: 12, color: 'var(--faint)', fontSize: 13 }}>%</span>
                  </div>
                </Field>
                <Field label="Entry price (PKR)" error={errors.priceFrom}>
                  <input className={`input ${errors.priceFrom ? 'invalid' : ''}`} type="number" placeholder="140600000" value={form.priceFrom} onChange={(e) => set('priceFrom', e.target.value)} />
                </Field>
                <Field label="Price up to (PKR)">
                  <input className="input" type="number" placeholder="319200000" value={form.priceTo} onChange={(e) => set('priceTo', e.target.value)} />
                </Field>
                <Field label="Commission at entry price">
                  <div className="input mono" style={{ display: 'flex', alignItems: 'center', background: 'var(--gold-wash)', borderColor: '#e3d2ae' }}>
                    {money(estimate, 'PKR')}
                  </div>
                </Field>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Unit configuration</h3></div>
            <div className="panel-body">
              <div className="grid2">
                <Field label="Configuration">
                  <input className="input" placeholder="1–3 bed" value={form.beds} onChange={(e) => set('beds', e.target.value)} />
                </Field>
                <Field label="Size from (sq ft)" error={errors.sizeFrom}>
                  <input className={`input ${errors.sizeFrom ? 'invalid' : ''}`} type="number" placeholder="780" value={form.sizeFrom} onChange={(e) => set('sizeFrom', e.target.value)} />
                </Field>
                <Field label="Size up to (sq ft)">
                  <input className="input" type="number" placeholder="1980" value={form.sizeTo} onChange={(e) => set('sizeTo', e.target.value)} />
                </Field>
                <Field label="Payment plan (three steps)">
                  <input className="input" value={form.plan1} onChange={(e) => set('plan1', e.target.value)} />
                </Field>
                <div />
                <Field label="&nbsp;"><input className="input" value={form.plan2} onChange={(e) => set('plan2', e.target.value)} /></Field>
                <Field label="&nbsp;"><input className="input" value={form.plan3} onChange={(e) => set('plan3', e.target.value)} /></Field>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Description & amenities</h3></div>
            <div className="panel-body">
              <Field label="About the development" hint="This appears on the public project page and in the marketing kit." error={errors.desc}>
                <textarea className={`input ${errors.desc ? 'invalid' : ''}`} placeholder="Waterfront high-rise with 1–3 bedroom residences…" value={form.desc} onChange={(e) => set('desc', e.target.value)} />
              </Field>
              <Field label="Amenities (comma separated)" hint="e.g. Infinity pool, Marina access, Concierge">
                <input className="input" placeholder="Infinity pool, Gym, Concierge" value={form.amenities} onChange={(e) => set('amenities', e.target.value)} />
              </Field>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Imagery & documents</h3><button className="btn btn-sm" onClick={applyStock}><Sparkles size={12} /> Use stock imagery</button></div>
            <div className="panel-body">
              {errors.img1 && <div className="inline-note bad" style={{ marginBottom: 10 }}><X size={14} /> {errors.img1}</div>}
              <Field label="Hero image URL" error={errors.img1}>
                <input className={`input ${errors.img1 ? 'invalid' : ''}`} placeholder="https://…" value={form.img1} onChange={(e) => set('img1', e.target.value)} />
              </Field>
              <div className="grid2" style={{ marginTop: 12 }}>
                <Field label="Second image URL"><input className="input" placeholder="https://…" value={form.img2} onChange={(e) => set('img2', e.target.value)} /></Field>
                <Field label="Third image URL"><input className="input" placeholder="https://…" value={form.img3} onChange={(e) => set('img3', e.target.value)} /></Field>
                <Field label="Brochure file name"><input className="input" placeholder="brochure.pdf" value={form.brochure} onChange={(e) => set('brochure', e.target.value)} /></Field>
                <Field label="Floor plans file name"><input className="input" placeholder="floor-plans.pdf" value={form.floorPlans} onChange={(e) => set('floorPlans', e.target.value)} /></Field>
              </div>
              <div className="inline-note" style={{ marginTop: 12 }}><ImagePlus size={14} /> In the production build this becomes an upload with virus scanning and image optimisation. For the demo, paste an image URL or use stock imagery.</div>
            </div>
          </div>
        </div>

        <aside className="sticky-card">
          <div className="panel">
            <div className="panel-head"><h3>Broker preview</h3></div>
            <div className="panel-body">
              <div style={{ borderRadius: 10, overflow: 'hidden', height: 160, background: 'var(--paper-deep)', position: 'relative' }}>
                {form.img1 && <img src={form.img1} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                {!form.img1 && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--faint)', fontSize: 11 }}>Image preview</div>}
                <span className="commission-tag" style={{ position: 'absolute', top: 8, right: 8 }}>{pct(commission)} commission</span>
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 20, marginTop: 10 }}>{form.name || 'Project name'}</div>
              <div className="xs muted">{form.area || 'Community'}, Dubai · {form.handover || 'Handover TBC'}</div>
              <div className="row between" style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                <div><div className="xs faint">From</div><div className="mono">{money(from, 'PKR', true)}</div></div>
                <div style={{ textAlign: 'right' }}><div className="xs faint">Broker earns</div><div className="mono" style={{ color: 'var(--gold)' }}>{money(estimate, 'PKR')}</div></div>
              </div>
              <div className="xs faint" style={{ marginTop: 9 }}>Publishing to {me?.name} · verified broker network</div>
            </div>
          </div>

          <div className="col" style={{ gap: 8, marginTop: 14 }}>
            <button className="btn btn-dark btn-block" onClick={() => save('live')}><Send size={14} /> {existing ? 'Save & keep live' : 'Publish project'}</button>
            <button className="btn btn-block" onClick={() => save('draft')}><Save size={14} /> Save as draft</button>
            <button className="btn btn-ghost btn-block" onClick={() => navigate(-1)}>Cancel</button>
          </div>
          <div className="inline-note" style={{ marginTop: 12 }}><Check size={14} /> Commission and terms are locked into every collaboration accepted from this listing.</div>
        </aside>
      </div>
    </div>
  )
}
