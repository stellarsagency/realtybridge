import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Building2, Check, FileText, ShieldCheck, Upload, UserRound } from 'lucide-react'
import { useStore } from '../store'
import { isEmail } from '../lib'
import { useToast } from '../components/Toast'

type Form = {
  role: 'broker' | 'developer'
  kind: 'company' | 'solo'
  name: string
  rep: string
  email: string
  phone: string
  city: string
  licence: string
  about: string
  docs: string[]
  consent: boolean
}

const BROKER_DOCS = ['Company registration certificate', 'Broker licence / membership card', 'Representative CNIC']
const DEV_DOCS = ['Trade licence', 'RERA registration', 'Authorised signatory ID', 'Marketing authorisation letter']

export function Register() {
  const { registerOrg } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [reference, setReference] = useState('')
  const [form, setForm] = useState<Form>({
    role: 'broker', kind: 'company', name: '', rep: '', email: '', phone: '',
    city: '', licence: '', about: '', docs: [], consent: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const docs = form.role === 'broker' ? BROKER_DOCS : DEV_DOCS
  const set = (k: keyof Form, v: string | boolean | string[]) => setForm((f) => ({ ...f, [k]: v }))

  const submit = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.rep.trim()) e.rep = 'Required'
    if (!isEmail(form.email)) e.email = 'Enter a valid business email'
    if (form.phone.replace(/\D/g, '').length < 8) e.phone = 'Enter a valid mobile number'
    if (!form.city.trim()) e.city = 'Required'
    if (form.docs.length < 2) e.docs = 'Upload at least two documents'
    if (!form.consent) e.consent = 'Consent is required'
    setErrors(e)
    if (Object.keys(e).length) { push('Please fix the highlighted fields.', 'err'); return }
    const id = registerOrg({
      role: form.role,
      kind: form.role === 'broker' ? form.kind : 'company',
      name: form.name.trim(),
      rep: form.rep.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      licence: form.licence.trim(),
      about: form.about.trim(),
      docs: form.docs,
    })
    setReference(id)
    setDone(true)
    window.scrollTo({ top: 0 })
  }

  if (done) {
    return (
      <div className="auth" style={{ gridTemplateColumns: '1fr' }}>
        <main className="auth-form-wrap" style={{ background: 'var(--paper)' }}>
          <div className="auth-form" style={{ maxWidth: 460, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--gold-wash)', color: 'var(--gold)', display: 'grid', placeItems: 'center', margin: '0 auto' }}>
              <ShieldCheck size={30} />
            </div>
            <h1 style={{ marginTop: 24 }}>Application received.</h1>
            <p className="sub" style={{ maxWidth: 360, margin: '10px auto 0' }}>
              Thank you, {form.rep.split(' ')[0] || 'there'}. Our verification team is reviewing
              <b> {form.name}</b>. You'll receive an email once your {form.role === 'broker' ? 'brokerage' : 'company'} is approved — usually within one working day.
            </p>
            <div className="panel" style={{ marginTop: 24, textAlign: 'left' }}>
              <div className="panel-body">
                <div className="row between sm"><span className="muted">Reference</span><span className="mono">{reference || 'RB-PENDING'}</span></div>
                <div className="row between sm" style={{ marginTop: 8 }}><span className="muted">Type</span><span style={{ textTransform: 'capitalize' }}>{form.role} · {form.kind}</span></div>
                <div className="row between sm" style={{ marginTop: 8 }}><span className="muted">Documents</span><span>{form.docs.length} uploaded</span></div>
              </div>
            </div>
            <button className="btn btn-dark btn-block btn-lg" style={{ marginTop: 22 }} onClick={() => navigate('/login')}>
              Return to sign in <ArrowRight size={15} />
            </button>
            <div className="xs faint" style={{ marginTop: 14 }}>
              In the demo, approval can be completed from the Admin → Approvals queue.
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="auth" style={{ gridTemplateColumns: '1fr', background: 'var(--paper)' }}>
      <main className="auth-form-wrap" style={{ alignItems: 'flex-start', paddingTop: 34 }}>
        <div className="auth-form" style={{ maxWidth: 560 }}>
          <div className="row between">
            <Link to="/login" className="row xs muted" style={{ gap: 6, fontWeight: 700 }}><ArrowLeft size={14} /> Back to sign in</Link>
            <span className="xs faint">Step 1 of 1 · Verification follows</span>
          </div>

          <div className="eyebrow" style={{ marginTop: 24 }}>Request access</div>
          <h1>Join the private market.</h1>
          <p className="sub" style={{ maxWidth: 440 }}>
            Every member is verified before they can see inventory. Tell us who you are and
            upload the documents our team needs to approve you.
          </p>

          <div className="grid2" style={{ marginTop: 22 }}>
            {(['broker', 'developer'] as const).map((r) => {
              const Icon = r === 'broker' ? UserRound : Building2
              const on = form.role === r
              return (
                <button key={r} type="button" onClick={() => { set('role', r); set('docs', []); set('kind', 'company') }}
                  className="panel" style={{ textAlign: 'left', padding: 16, cursor: 'pointer', borderColor: on ? 'var(--gold)' : 'var(--line)', background: on ? '#fdf8ee' : 'var(--card)' }}>
                  <div className="row between">
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: on ? 'var(--gold)' : 'var(--paper-deep)', color: on ? '#fff' : 'var(--muted)', display: 'grid', placeItems: 'center' }}>
                      <Icon size={17} />
                    </div>
                    {on && <Check size={15} style={{ color: 'var(--gold)' }} />}
                  </div>
                  <div className="b" style={{ marginTop: 10, textTransform: 'capitalize' }}>{r === 'broker' ? 'Broker / agent' : 'Developer'}</div>
                  <div className="xs muted" style={{ marginTop: 3 }}>{r === 'broker' ? 'Discover inventory and earn commission' : 'Publish projects and reach brokers'}</div>
                </button>
              )
            })}
          </div>

          {form.role === 'broker' && (
            <div style={{ marginTop: 14 }}>
              <div className="grid2">
                {(['company', 'solo'] as const).map((k) => (
                  <button key={k} type="button" onClick={() => set('kind', k)} className="btn" style={{ borderColor: form.kind === k ? 'var(--gold)' : 'var(--line)', background: form.kind === k ? 'var(--gold-wash)' : 'transparent' }}>
                    {k === 'company' ? 'Registered company' : 'Independent agent'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid2" style={{ marginTop: 20 }}>
            <div className="field">
              <label>{form.role === 'broker' ? 'Company legal name' : 'Company name'}</label>
              <input className={`input ${errors.name ? 'invalid' : ''}`} placeholder={form.role === 'broker' ? 'e.g. Crescent Realty' : 'e.g. Palm Crest Developments'} value={form.name} onChange={(e) => set('name', e.target.value)} />
              {errors.name && <div className="err">{errors.name}</div>}
            </div>
            <div className="field">
              <label>Authorised representative</label>
              <input className={`input ${errors.rep ? 'invalid' : ''}`} placeholder="Full name" value={form.rep} onChange={(e) => set('rep', e.target.value)} />
              {errors.rep && <div className="err">{errors.rep}</div>}
            </div>
            <div className="field">
              <label>Business email</label>
              <input className={`input ${errors.email ? 'invalid' : ''}`} placeholder="name@company.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              {errors.email && <div className="err">{errors.email}</div>}
            </div>
            <div className="field">
              <label>Mobile number</label>
              <input className={`input ${errors.phone ? 'invalid' : ''}`} placeholder={form.role === 'broker' ? '+92 3xx xxxxxxx' : '+971 4 xxx xxxx'} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              {errors.phone && <div className="err">{errors.phone}</div>}
            </div>
            <div className="field">
              <label>City</label>
              <input className={`input ${errors.city ? 'invalid' : ''}`} placeholder="Lahore / Dubai" value={form.city} onChange={(e) => set('city', e.target.value)} />
              {errors.city && <div className="err">{errors.city}</div>}
            </div>
            <div className="field">
              <label>Licence / registration ID</label>
              <input className="input" placeholder={form.role === 'broker' ? 'PK-REA-…' : 'DLD-RERA-…'} value={form.licence} onChange={(e) => set('licence', e.target.value)} />
            </div>
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <label>About the business <span className="faint" style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
            <textarea className="input" placeholder="A short description shown on your profile." value={form.about} onChange={(e) => set('about', e.target.value)} />
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="label" style={{ marginBottom: 8 }}>Verification documents</div>
            {docs.map((d) => {
              const uploaded = form.docs.includes(d)
              return (
                <div key={d} className="file-row">
                  <div className="doc-ic" style={{ background: uploaded ? 'var(--green-wash)' : 'var(--paper-deep)', color: uploaded ? 'var(--green)' : 'var(--muted)' }}>
                    {uploaded ? <Check size={15} /> : <FileText size={15} />}
                  </div>
                  <div className="grow">
                    <div className="b sm">{d}</div>
                    <div className="xs muted">{uploaded ? 'document.pdf · uploaded' : 'PDF or JPG · up to 10 MB'}</div>
                  </div>
                  <button className={`btn btn-sm ${uploaded ? '' : 'btn-soft'}`} onClick={() => set('docs', uploaded ? form.docs.filter((x) => x !== d) : [...form.docs, d])}>
                    {uploaded ? 'Remove' : <><Upload size={12} /> Upload</>}
                  </button>
                </div>
              )
            })}
            {errors.docs && <div className="err" style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600, marginTop: 6 }}>{errors.docs}</div>}
          </div>

          <label className="check" style={{ marginTop: 18 }}>
            <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} />
            <div>
              I confirm the information is accurate, I am authorised to represent this business, and I accept the
              Terms, Privacy Notice and commission policy.
              {errors.consent && <div className="err" style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600 }}>{errors.consent}</div>}
            </div>
          </label>

          <button className="btn btn-dark btn-lg btn-block" style={{ marginTop: 18 }} onClick={submit}>
            Submit application <ArrowRight size={15} />
          </button>
          <div className="center xs faint" style={{ margin: '12px 0 40px' }}>
            Already approved? <Link to="/login" className="link">Sign in</Link>
          </div>
        </div>
      </main>
    </div>
  )
}
