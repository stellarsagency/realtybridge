import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Check, Download, Handshake, Lock, MapPin,
  Megaphone, ShieldCheck, Star, Users,
} from 'lucide-react'
import { useStore } from '../store'
import { BrandMark } from '../components/BrandMark'
import { pct, money } from '../lib'

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.12 })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${seen ? 'in' : ''}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

const LOGOS = ['Palm Crest', 'Azure Bay', 'Marina Horizon', 'Skyline Gate', 'Desert Bloom']

const QUOTES = [
  { text: 'The commission was agreed before we introduced a single client. That changed how our team works.', name: 'Hamza Qureshi', org: 'Crescent Realty · Lahore' },
  { text: 'One place for the terms, the documents and the conversation. Our overseas buyers move faster now.', name: 'Saad Mahmood', org: 'Margalla Properties · Islamabad' },
  { text: 'The marketing kit is client-ready in seconds. It makes us look like a Dubai desk, not a call centre.', name: 'Reem Al Marri', org: 'Gulf Connect Realty · Dubai' },
]

export function Landing() {
  const { state } = useStore()
  const navigate = useNavigate()
  const featured = state.projects.filter((p) => p.status === 'live')
  const main = featured.find((p) => p.id === 'P1') || featured[0]
  const side = featured.filter((p) => p.id !== main?.id).slice(0, 2)

  return (
    <div className="landing">
      <header className="site-nav">
        <div className="landing-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div className="brand-mark"><BrandMark /></div>
          <div>
            <div className="brand-name">REALTYBRIDGE</div>
            <div className="brand-sub">Private Market</div>
          </div>
        </div>
        <nav className="nav-links">
          <a href="#network">The network</a>
          <a href="#listings">Developments</a>
          <a href="#advantage">The advantage</a>
          <a href="#developers">Membership</a>
        </nav>
        <div className="nav-right">
          <span className="nav-live"><i /> Live market</span>
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Sign in</button>
          <button className="btn btn-dark" onClick={() => navigate('/register')}>Request access</button>
        </div>
      </header>

      <section className="hero hero-v2">
        <div className="hero-copy">
          <div className="hero-badge"><span className="live-dot" /> Dubai new developments · Broker network</div>
          <h1>The private market for <span className="accent">new</span> developments.</h1>
          <p>
            RealtyBridge connects verified developers with the brokers who move Dubai's
            new-build market — commission agreed in writing, every conversation on-platform,
            and a client-ready marketing kit in one click.
          </p>
          <div className="hero-cta">
            <button className="btn btn-dark btn-lg" onClick={() => navigate('/login')}>
              Enter the network <ArrowRight size={15} />
            </button>
            <button className="btn btn-lg" onClick={() => navigate('/register')}>Request developer access</button>
          </div>

          <div className="hero-trust">
            <div className="avatar-row">
              {['B1', 'B3', 'D1', 'B9'].map((id, i) => {
                const o = state.orgs.find((x) => x.id === id)
                return <div key={id} className={`avatar xs hue-${i + 1}`}>{o?.name.slice(0, 2).toUpperCase()}</div>
              })}
            </div>
            <span><b>2,400+ verified brokers</b> already inside the network</span>
          </div>

          <div className="hero-stats">
            <div className="hero-stat"><div className="v">PKR 2.5B</div><div className="k">Inventory listed</div></div>
            <div className="hero-stat"><div className="v">38</div><div className="k">Developers</div></div>
            <div className="hero-stat"><div className="v">1,100+</div><div className="k">Deals closed</div></div>
            <div className="hero-stat"><div className="v">3.2h</div><div className="k">Avg. response</div></div>
          </div>
        </div>

        <div className="hero-visual">
          <img src={main?.images[0] || 'https://images.unsplash.com/photo-1611577810610-642f8ac05c32?auto=format&fit=crop&w=1400&q=70'} alt="Dubai waterfront development" />
          <div className="hero-verified"><ShieldCheck size={13} /> Verified inventory · RERA</div>
          <div className="hero-quote">“The terms were honoured exactly as agreed. That is rare in this market.”</div>
          <div className="hero-tag"><span>2.5%</span> commission · Creek Harbour</div>
          <div className="hero-float">
            <div>
              <div className="k">On the market</div>
              <div className="v">PKR 2.5B</div>
              <div className="s">Marina · Creek Harbour · Business Bay</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="k">Live now</div>
              <div className="v">24</div>
              <div className="s">developments</div>
            </div>
          </div>
        </div>
      </section>

      <section className="logo-strip">
        <span className="trust-label">Representing inventory from</span>
        <div className="logo-row">
          {LOGOS.map((l) => <span key={l} className="logo-item">{l}</span>)}
        </div>
        <span className="trust-note">38 verified developers · 11 markets</span>
      </section>

      <Reveal>
        <section className="landing-section" id="network">
          <div className="top">
            <div>
              <div className="eyebrow">How it works</div>
              <h2 style={{ marginTop: 12 }}>Three roles. One quiet market.</h2>
            </div>
            <p className="lead">
              No cold lists, no leaked numbers, no commission surprises. A closed network
              with one rule: everything is agreed and recorded where both sides can see it.
            </p>
          </div>
          <div className="steps-v2">
            <div className="step-card">
              <div className="step-top"><span className="step-num">01</span><div className="step-ic"><Megaphone size={18} /></div></div>
              <h3>Developers list</h3>
              <p>Publish projects with an upfront commission, payment plan and marketing kit. One monthly membership — no per-deal surprises.</p>
              <span className="step-link">For developers <ArrowRight size={13} /></span>
            </div>
            <div className="step-card">
              <div className="step-top"><span className="step-num">02</span><div className="step-ic"><Handshake size={18} /></div></div>
              <h3>Brokers apply</h3>
              <p>Discover verified inventory, see the commission before you invest time, and request collaboration in one click.</p>
              <span className="step-link">For brokers <ArrowRight size={13} /></span>
            </div>
            <div className="step-card">
              <div className="step-top"><span className="step-num">03</span><div className="step-ic"><ShieldCheck size={18} /></div></div>
              <h3>Close on-platform</h3>
              <p>Chat with contact details masked, present the kit to your client, and keep the full trail in one place.</p>
              <span className="step-link">How it closes <ArrowRight size={13} /></span>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="landing-section" id="listings">
          <div className="top">
            <div>
              <div className="eyebrow">Selected developments</div>
              <h2 style={{ marginTop: 12 }}>Currently on the market.</h2>
            </div>
            <button className="btn" onClick={() => navigate('/login')}>View all inventory <ArrowRight size={14} /></button>
          </div>
          <div className="featured-editorial">
            {main && (
              <article className="feature-main" onClick={() => navigate('/login')}>
                <img src={main.images[0]} alt={main.name} />
                <div className="feature-shade" />
                <div className="feature-overlay">
                  <div className="row wrap" style={{ gap: 6 }}>
                    <span className="badge on-image">Live</span>
                    <span className="badge on-image gold">{pct(main.commission)} commission</span>
                  </div>
                  <h3>{main.name}</h3>
                  <div className="feature-meta"><MapPin size={12} /> {main.area}, Dubai · {main.beds} · from {money(main.priceFrom, main.currency, true)}</div>
                  <span className="feature-link">View development <ArrowUpRight size={14} /></span>
                </div>
              </article>
            )}
            <div className="feature-side">
              {side.map((p) => (
                <article key={p.id} className="feature-row" onClick={() => navigate('/login')}>
                  <div className="feature-row-img"><img src={p.images[0]} alt={p.name} /></div>
                  <div className="feature-row-body">
                    <span className="badge gold">{pct(p.commission)} commission</span>
                    <h3>{p.name}</h3>
                    <div className="xs muted">{p.area} · from {money(p.priceFrom, p.currency, true)}</div>
                    <span className="feature-link">View <ArrowUpRight size={12} /></span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="landing-section" id="advantage">
          <div className="showcase">
            <div className="showcase-copy">
              <div className="eyebrow">The broker advantage</div>
              <h2>Commission in writing.<br />Clients in your hand.</h2>
              <p>
                The deal is clear before the first viewing. The developer publishes the rate,
                you accept it in-platform, and the terms are frozen to your collaboration.
              </p>
              <ul className="benefit-list">
                <li><span className="benefit-ic"><ShieldCheck size={16} /></span><div><b>Commission fixed before you apply</b><span>No renegotiation after the client visit.</span></div></li>
                <li><span className="benefit-ic"><Lock size={16} /></span><div><b>Contact details stay hidden</b><span>Phone numbers, emails and links are blocked in chat.</span></div></li>
                <li><span className="benefit-ic"><Download size={16} /></span><div><b>Client-ready marketing kit</b><span>Branded PDF with payment plan, images and commission.</span></div></li>
                <li><span className="benefit-ic"><Star size={16} /></span><div><b>Ratings from closed deals only</b><span>Reputation earned on-platform, never purchased.</span></div></li>
              </ul>
              <button className="btn btn-dark" onClick={() => navigate('/login')}>Enter the network <ArrowRight size={14} /></button>
            </div>

            <div className="deal-mock">
              <div className="deal-mock-head">
                <div><div className="eyebrow" style={{ color: 'var(--gold-bright)' }}>Commission agreement</div><div className="deal-ref">DL-2041 · Palm Crest Marina Residences</div></div>
                <span className="badge ok">Accepted</span>
              </div>
              <div className="deal-mock-body">
                <div className="row between">
                  <div className="xs muted">Agreed rate</div>
                </div>
                <div className="deal-rate">2.0<span>%</span></div>
                <div className="deal-grid">
                  <div><div className="k">On entry price</div><div className="v">PKR 14.06 Cr</div></div>
                  <div><div className="k">Broker earns</div><div className="v">PKR 28.12 Lac</div></div>
                </div>
                <div className="deal-timeline">
                  <div><i className="done" /><span>Broker requested · 2.0%</span><em>v1</em></div>
                  <div><i className="done" /><span>Developer countered · 1.5%</span><em>v2</em></div>
                  <div><i className="done" /><span>Broker accepted · terms frozen</span><em>v2</em></div>
                </div>
                <div className="deal-foot"><Lock size={12} /> Accepted terms cannot be silently edited</div>
              </div>
              <div className="deal-stamp">AGREED</div>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="landing-section">
          <div className="top">
            <div><div className="eyebrow">From the network</div><h2 style={{ marginTop: 12 }}>Quiet confidence.</h2></div>
            <p className="lead">The best partnerships start with clear terms. These are the people closing on them.</p>
          </div>
          <div className="testimonial-grid">
            {QUOTES.map((q, i) => (
              <figure key={q.name} className="quote-card">
                <div className="row" style={{ gap: 2 }}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill="var(--gold)" color="var(--gold)" />)}</div>
                <blockquote>“{q.text}”</blockquote>
                <figcaption>
                  <div className={`avatar sm hue-${i + 1}`}>{q.name.split(' ').map((w) => w[0]).join('')}</div>
                  <div><div className="b sm">{q.name}</div><div className="xs muted">{q.org}</div></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </Reveal>

      <section className="dev-band" id="developers">
        <div>
          <div className="eyebrow" style={{ color: 'var(--gold-bright)' }}>For developers</div>
          <h2 style={{ marginTop: 12 }}>Reach brokers who already have the client.</h2>
          <p>
            A verified, commission-first audience of Pakistani and GCC brokerages. Publish
            inventory, control the terms, and run banner, popup and event campaigns to the
            brokers you want — all from one dashboard.
          </p>
          <div className="row wrap" style={{ marginTop: 24, gap: 26 }}>
            <div className="kpi"><div className="k">Broker reach</div><div className="v" style={{ color: '#fff' }}>2,400+</div></div>
            <div className="kpi"><div className="k">Avg. response</div><div className="v" style={{ color: '#fff' }}>3.2 hrs</div></div>
            <div className="kpi"><div className="k">Markets</div><div className="v" style={{ color: '#fff' }}>11</div></div>
          </div>
          <div className="row wrap" style={{ gap: 8, marginTop: 24 }}>
            {['Banner', 'Popup', 'Event', 'Webinar'].map((x) => <span key={x} className="campaign-chip">{x}</span>)}
          </div>
        </div>
        <div className="price">
          <div className="k">Developer membership · Growth</div>
          <div className="v">PKR 115,000 <span>/ month</span></div>
          <ul>
            <li><Check size={14} /> Up to 20 live listings with commission control</li>
            <li><Check size={14} /> Broker requests, secure chat and analytics</li>
            <li><Check size={14} /> Banner, popup and event campaigns</li>
            <li><Check size={14} /> Marketing kit generated for every project</li>
          </ul>
          <button className="btn btn-gold btn-block" style={{ marginTop: 18 }} onClick={() => navigate('/register')}>Apply for developer access</button>
          <div className="xs" style={{ color: '#8d8a80', marginTop: 10 }}>Starter PKR 60,000 · Enterprise PKR 265,000</div>
        </div>
      </section>

      <Reveal>
        <section className="final-cta">
          <div>
            <div className="eyebrow" style={{ color: 'var(--gold-bright)' }}>Membership</div>
            <h2>Request your seat<br />at the table.</h2>
            <p>Every member is verified. Every commission is written down. Every conversation stays here.</p>
          </div>
          <div className="col" style={{ gap: 10, minWidth: 220 }}>
            <button className="btn btn-gold btn-lg btn-block" onClick={() => navigate('/register')}>Request access <ArrowRight size={15} /></button>
            <button className="btn btn-lg btn-block" style={{ borderColor: 'rgba(255,255,255,.2)', color: '#fff', background: 'rgba(255,255,255,.04)' }} onClick={() => navigate('/login')}>Sign in to the network</button>
            <div className="xs" style={{ color: '#8d8a80', textAlign: 'center' }}>Approval usually within one working day</div>
          </div>
        </section>
      </Reveal>

      <footer className="site-footer">
        <div className="footer-brand">
          <div className="row" style={{ gap: 10 }}>
            <div className="brand-mark" style={{ width: 32, height: 32 }}><BrandMark size={20} /></div>
            <div><div className="brand-name">REALTYBRIDGE</div><div className="brand-sub">Private Market</div></div>
          </div>
          <p>Verified developers. Verified brokers. Commission agreed in writing.</p>
          <div className="xs muted">Dubai · Lahore · Karachi</div>
        </div>
        <div className="footer-cols">
          <div><div className="footer-h">Marketplace</div><Link to="/login">Discover</Link><Link to="/login">Developments</Link><Link to="/login">Developers</Link></div>
          <div><div className="footer-h">Members</div><Link to="/register">Broker access</Link><Link to="/register">Developer access</Link><Link to="/login">Sign in</Link></div>
          <div><div className="footer-h">Company</div><a href="#network">How it works</a><a href="#developers">Membership</a><a href="#advantage">Commission policy</a></div>
          <div><div className="footer-h">Contact</div><span>hello@realtybridge.example</span><span>Support · 9am–6pm GST</span></div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 RealtyBridge. All rights reserved.</span>
          <div className="row" style={{ gap: 18 }}><span>Terms</span><span>Privacy</span><span>Commission policy</span></div>
        </div>
      </footer>
    </div>
  )
}
