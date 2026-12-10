import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Check, Download, MapPin, ShieldCheck } from 'lucide-react'
import { useStore } from '../store'
import { money, pct } from '../lib'

export function Kit() {
  const { id } = useParams()
  const { state, org } = useStore()
  const navigate = useNavigate()
  const project = state.projects.find((p) => p.id === id)

  if (!project) {
    return <div className="kit-page" style={{ padding: 60 }}><h1 style={{ fontFamily: 'var(--serif)' }}>Marketing kit not found.</h1><button className="btn" style={{ marginTop: 16 }} onClick={() => navigate(-1)}>Go back</button></div>
  }
  const dev = org(project.devId)

  return (
    <div className="kit-page">
      <div className="kit-bar no-print">
        <button className="btn btn-sm btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back to app</button>
        <div className="row" style={{ gap: 8 }}>
          <span className="xs faint">Generated from live project data · {new Date().toLocaleDateString('en-GB')}</span>
          <button className="btn btn-sm btn-dark" onClick={() => window.print()}><Download size={13} /> Print / Save PDF</button>
        </div>
      </div>

      <div className="kit-sheet">
        <div className="kit-head">
          <div>
            <div className="kit-logo">REALTYBRIDGE</div>
            <div className="kit-k" style={{ marginTop: 4 }}>Marketing kit · broker edition</div>
            <h1>{project.name}</h1>
            <div className="row" style={{ gap: 6, color: '#6c6558', fontSize: 11 }}><MapPin size={12} /> {project.area}, {project.city} · {project.type} · Handover {project.handover}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="kit-k">Commission</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 38, lineHeight: 1 }}>{pct(project.commission)}</div>
            <div style={{ fontSize: 9, color: '#8a8374' }}>of final sale value</div>
          </div>
        </div>

        <div className="kit-hero">
          <img src={project.images[0]} alt={project.name} />
        </div>

        <div className="kit-cols">
          <div>
            <div className="kit-k">The development</div>
            <p style={{ fontSize: 12.5, lineHeight: 1.75, color: '#4f4a40', marginTop: 6 }}>{project.desc}</p>
            <div className="kit-k" style={{ marginTop: 18 }}>Key features</div>
            <div className="tag-row" style={{ marginTop: 6 }}>
              {project.amenities.map((a) => <span key={a} className="tag" style={{ background: '#f1ece2', color: '#5f594d' }}>{a}</span>)}
            </div>
            <div className="kit-k" style={{ marginTop: 18 }}>Payment plan</div>
            <table className="kit-table">
              <tbody>
                {project.paymentPlan.map((s, i) => (
                  <tr key={s}><td>{i + 1}. {s.split(' ').slice(1).join(' ')}</td><td>{s.match(/\d+%/)?.[0]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="kit-comm">
              <div className="kit-k">Broker commission</div>
              <div className="big">{pct(project.commission)}</div>
              <div style={{ fontSize: 10.5, color: '#6c6558', marginTop: 4 }}>Paid by the developer on completion of the sale.</div>
              <table className="kit-table" style={{ marginTop: 10 }}>
                <tbody>
                  <tr><td>Entry price</td><td>{money(project.priceFrom, project.currency, true)}</td></tr>
                  <tr><td>Est. commission</td><td>{money(project.priceFrom * project.commission / 100, project.currency)}</td></tr>
                  <tr><td>Configuration</td><td>{project.beds}</td></tr>
                  <tr><td>Size</td><td>{project.sizeFrom.toLocaleString()}–{project.sizeTo.toLocaleString()} sq ft</td></tr>
                </tbody>
              </table>
            </div>
            <div className="kit-k" style={{ marginTop: 18 }}>The developer</div>
            <div style={{ marginTop: 8 }}>
              <div className="row" style={{ gap: 8 }}>
                <div className="avatar sm hue-1"><Building2 size={13} /></div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{dev?.name}</div>
                  <div style={{ fontSize: 10, color: '#8a8374' }}>★ {dev?.rating.toFixed(1)} · {dev?.ratingCount} verified reviews · {dev?.dealsClosed} closed deals</div>
                </div>
              </div>
              {dev?.verified && <div className="row" style={{ gap: 5, marginTop: 7, fontSize: 10, color: '#2f6b50' }}><ShieldCheck size={12} /> Verified developer · RERA registered</div>}
            </div>
            <div className="kit-comm" style={{ marginTop: 16, background: '#fff' }}>
              <div className="row" style={{ gap: 6, fontSize: 10.5, fontWeight: 700 }}><Check size={12} /> Terms confirmed in writing</div>
              <div style={{ fontSize: 9.5, color: '#6c6558', marginTop: 5, lineHeight: 1.5 }}>
                This commission is locked to the collaboration on RealtyBridge. Contact details remain hidden — arrange viewings through the platform chat.
              </div>
            </div>
          </div>
        </div>

        <div className="kit-foot">
          <b>REALTYBRIDGE PRIVATE MARKET</b> · realtybridge.example · Dubai · Lahore · Karachi<br />
          Prepared for broker use with a prospective client. Figures are indicative and subject to the developer's sale agreement and availability. Commission is paid by the developer, not the buyer. This document does not constitute an offer. Ref {project.id} · {project.brochure}.
        </div>
      </div>
    </div>
  )
}
