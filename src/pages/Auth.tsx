import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, Building2, Eye, EyeOff, Lock, Mail, ShieldCheck, UserRound,
} from 'lucide-react'
import { useStore } from '../store'
import { BrandMark } from '../components/BrandMark'
import { isEmail } from '../lib'

const ROLES = [
  { value: 'broker', label: 'Broker', sub: 'Discover & earn', icon: UserRound },
  { value: 'developer', label: 'Developer', sub: 'List & connect', icon: Building2 },
  { value: 'admin', label: 'Admin', sub: 'Operations', icon: ShieldCheck },
] as const

const DEMO = [
  { role: 'broker' as const, name: 'Crescent Realty', person: 'Hamza Qureshi', code: 'B1 · Lahore', icon: UserRound },
  { role: 'developer' as const, name: 'Palm Crest Developments', person: 'Layla Al Mansoori', code: 'D1 · Dubai', icon: Building2 },
  { role: 'admin' as const, name: 'Platform operations', person: 'Imran Siddiqui', code: 'RealtyBridge', icon: ShieldCheck },
]

const COPY: Record<string, { title: string; sub: string; email: string }> = {
  broker: { title: 'Welcome back.', sub: 'Sign in to discover verified inventory and track every collaboration.', email: 'hamza@crescentrealty.pk' },
  developer: { title: 'Your portfolio awaits.', sub: 'Sign in to manage projects, broker requests and campaigns.', email: 'layla@palmcrest.ae' },
  admin: { title: 'Platform operations.', sub: 'Sign in to review partners, campaigns and subscriptions.', email: 'imran@realtybridge.example' },
}

export function Auth() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [role, setRole] = useState<'broker' | 'developer' | 'admin'>(
    params.get('role') === 'developer' ? 'developer' : params.get('role') === 'admin' ? 'admin' : 'broker',
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const copy = COPY[role]

  const signIn = (as: 'broker' | 'developer' | 'admin' = role) => {
    if (!isEmail(email || copy.email)) { setError('Enter a valid email address.'); return }
    if ((password || 'demo').length < 4) { setError('Password must be at least 4 characters.'); return }
    setError('')
    login(as)
    navigate(as === 'admin' ? '/admin' : as === 'developer' ? '/developer' : '/broker/discover')
  }

  return (
    <div className="auth-v2">
      <aside className="auth-visual">
        <img src="https://images.unsplash.com/photo-1611577810610-642f8ac05c32?auto=format&fit=crop&w=1600&q=75" alt="Dubai Marina skyline" />
        <div className="auth-visual-inner">
          <div className="row" style={{ gap: 10 }}>
            <div className="brand-mark"><BrandMark /></div>
            <div>
              <div className="brand-name">REALTYBRIDGE</div>
              <div className="brand-sub">Private Market</div>
            </div>
          </div>

          <div className="auth-visual-main">
            <div className="eyebrow">Member access · Dubai new developments</div>
            <h2>The right rooms<br />are quiet.</h2>
            <p>
              A verified broker network for Dubai's new-build market.
              Commission agreed in writing, contact details protected,
              and every deal in one place.
            </p>
            <div className="auth-quote">
              “The commission was agreed before we introduced a single client. That changed how we work.”
              <b>Hamza Qureshi · Crescent Realty, Lahore</b>
            </div>
          </div>

          <div className="auth-visual-foot">
            <div className="kv"><b>2,400+</b><span>Verified brokers</span></div>
            <div className="kv"><b>38</b><span>Developers</span></div>
            <div className="kv"><b>PKR 2.5B</b><span>Inventory</span></div>
            <span className="badge"><ShieldCheck size={12} /> Verified network</span>
          </div>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-form-v2">
          <div className="row between">
            <div className="eyebrow">Member sign in</div>
            <Link to="/" className="xs muted">← Back to site</Link>
          </div>

          <h1>{copy.title}</h1>
          <p className="sub">{copy.sub}</p>

          <div className="role-cards">
            {ROLES.map((r) => {
              const Icon = r.icon
              return (
                <button
                  key={r.value}
                  type="button"
                  className={`role-card ${role === r.value ? 'on' : ''}`}
                  onClick={() => { setRole(r.value); setError('') }}
                >
                  <span className="ic"><Icon size={15} /></span>
                  <b>{r.label}</b>
                  <span>{r.sub}</span>
                </button>
              )
            })}
          </div>

          <div className="col" style={{ gap: 13 }}>
            <div className="field">
              <label>Email address</label>
              <div className="input-wrap">
                <Mail size={15} />
                <input
                  className="input"
                  placeholder={copy.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && signIn()}
                />
              </div>
            </div>
            <div className="field">
              <label>Password</label>
              <div className="input-wrap">
                <Lock size={15} />
                <input
                  className="input"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && signIn()}
                  style={{ paddingRight: 42 }}
                />
                <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            {error && <div className="err" style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600 }}>{error}</div>}
            <div className="row between">
              <label className="check" style={{ margin: 0 }}><input type="checkbox" defaultChecked /> Keep me signed in</label>
              <span className="xs link">Forgot password?</span>
            </div>
            <button className="btn btn-dark btn-lg btn-block" onClick={() => signIn()}>
              Sign in to the network <ArrowRight size={15} />
            </button>
          </div>

          <div className="demo-panel">
            <div className="demo-panel-head">
              <span className="eyebrow muted">Demo access</span>
              <span className="xs faint">One click · no password</span>
            </div>
            {DEMO.map((d) => {
              const Icon = d.icon
              return (
                <button key={d.role} type="button" className="demo-access" onClick={() => signIn(d.role)}>
                  <span className="ic"><Icon size={15} /></span>
                  <span className="grow">
                    <span className="n" style={{ display: 'block' }}>{d.name}</span>
                    <span className="r" style={{ display: 'block' }}>{d.person} · {d.code}</span>
                  </span>
                  <ArrowRight size={14} className="arrow" />
                </button>
              )
            })}
          </div>

          <div className="center sm muted" style={{ marginTop: 18 }}>
            New to RealtyBridge? <Link to="/register" className="link">Request access</Link>
          </div>
          <div className="auth-legal">
            By signing in you agree to the <a href="#">Terms</a> and <a href="#">Privacy Notice</a>.
            Access is monitored and recorded for the security of all members.
          </div>
        </div>
      </main>
    </div>
  )
}
