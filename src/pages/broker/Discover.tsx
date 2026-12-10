import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Bookmark, MapPin, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useStore } from '../../store'
import { ProjectCard } from '../../components/ProjectCard'
import { Reveal } from '../../components/Reveal'
import { Empty, Pill, Select } from '../../components/UI'
import { money, pct } from '../../lib'

const TYPES = ['All', 'Off-plan', 'Residential', 'Commercial', 'Land']

export function Discover() {
  const { state, org, session } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const [area, setArea] = useState('All')
  const [minCommission, setMinCommission] = useState(0)
  const [sort, setSort] = useState('Recommended')

  const areas = useMemo(() => ['All', ...Array.from(new Set(state.projects.filter((p) => p.status === 'live').map((p) => p.area)))], [state.projects])

  const rows = useMemo(() => {
    let list = state.projects.filter((p) => p.status === 'live')
    if (type !== 'All') list = list.filter((p) => p.type === type)
    if (area !== 'All') list = list.filter((p) => p.area === area)
    if (minCommission > 0) list = list.filter((p) => p.commission >= minCommission)
    const needle = q.trim().toLowerCase()
    if (needle) {
      list = list.filter((p) =>
        [p.name, p.area, p.type, org(p.devId)?.name || ''].join(' ').toLowerCase().includes(needle),
      )
    }
    const copy = [...list]
    if (sort === 'Newest') copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    else if (sort === 'Price ↑') copy.sort((a, b) => a.priceFrom - b.priceFrom)
    else if (sort === 'Price ↓') copy.sort((a, b) => b.priceFrom - a.priceFrom)
    else if (sort === 'Commission') copy.sort((a, b) => b.commission - a.commission)
    else copy.sort((a, b) => (org(b.devId)?.rating || 0) - (org(a.devId)?.rating || 0) || b.commission - a.commission)
    return copy
  }, [state.projects, type, area, minCommission, q, sort, state.orgs])

  const banner = state.ads.find((a) => a.status === 'live' && a.type === 'Banner')
  const savedCount = session ? (state.saved[session.orgId] || []).length : 0
  const myApps = state.applications.filter((a) => a.brokerId === session?.orgId).length

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Broker workspace · {savedCount} saved · {myApps} collaborations</div>
          <h1>The market, privately.</h1>
          <div className="sub">Verified inventory from Dubai's developers — with the commission agreed before you invest a single hour.</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/broker/saved')}><Bookmark size={15} /> Saved</button>
        </div>
      </div>

      {banner && (
        <div className="panel" style={{ marginBottom: 18, overflow: 'hidden', position: 'relative', background: 'var(--ink)', color: '#fff', borderColor: '#24282e', display: 'flex', alignItems: 'stretch' }}>
          <div style={{ width: 220, flex: 'none', position: 'relative', overflow: 'hidden' }}>
            <img src={state.projects.find((p) => p.devId === banner.devId)?.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
          </div>
          <div className="grow" style={{ padding: '18px 22px' }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="badge gold">Sponsored</span>
              <span className="xs" style={{ color: '#8d8a80', letterSpacing: '.1em', textTransform: 'uppercase' }}>{org(banner.devId)?.name}</span>
            </div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 24, marginTop: 7, letterSpacing: '-.02em' }}>{banner.title}</div>
            <div className="xs" style={{ color: '#a8a294', marginTop: 4 }}>{banner.placement} · until {banner.end}</div>
          </div>
          <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'center' }}>
            <button className="btn btn-gold" onClick={() => navigate('/broker/discover')}>View development <ArrowUpRight size={14} /></button>
          </div>
        </div>
      )}

      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-body" style={{ padding: 14 }}>
          <div className="row wrap" style={{ gap: 10 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--faint)' }} />
              <input className="input" style={{ paddingLeft: 36 }} placeholder="Search project, area or developer" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div style={{ width: 170 }}>
              <Select value={area} onChange={setArea}>
                {areas.map((a) => <option key={a}>{a}</option>)}
              </Select>
            </div>
            <div style={{ width: 160 }}>
              <Select value={String(minCommission)} onChange={(v) => setMinCommission(Number(v))}>
                <option value="0">Any commission</option>
                <option value="1">1% and above</option>
                <option value="1.5">1.5% and above</option>
                <option value="2">2% and above</option>
                <option value="2.5">2.5% and above</option>
              </Select>
            </div>
            <div style={{ width: 150 }}>
              <Select value={sort} onChange={setSort}>
                {['Recommended', 'Newest', 'Commission', 'Price ↑', 'Price ↓'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </div>
          </div>
          <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
            {TYPES.map((t) => <Pill key={t} active={type === t} onClick={() => setType(t)}>{t}</Pill>)}
            <span className="grow" />
            <span className="xs faint" style={{ alignSelf: 'center' }}>{rows.length} developments</span>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="panel"><Empty icon={<SlidersHorizontal size={20} />} title="No developments match" text="Try clearing a filter or widening the commission range." /></div>
      ) : (
        <div className="project-grid">
          {rows.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 8) * 55}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      )}

      <div className="panel" style={{ marginTop: 22 }}>
        <div className="panel-body" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div className="doc-ic"><Sparkles size={16} /></div>
          <div className="grow">
            <div className="b sm">Why commission is shown upfront</div>
            <div className="xs muted" style={{ marginTop: 2 }}>RealtyBridge requires developers to publish the rate before a broker applies. No surprises after the client visit.</div>
          </div>
          <div className="kpi"><div className="k">Avg. commission</div><div className="v">{pct(2.0)}</div></div>
          <div className="kpi"><div className="k">Highest</div><div className="v">{pct(Math.max(...state.projects.map((p) => p.commission)))}</div></div>
          <div className="kpi"><div className="k">Inventory value</div><div className="v">{money(state.projects.reduce((a, p) => a + p.priceFrom, 0), 'PKR', true)}</div></div>
        </div>
      </div>
    </div>
  )
}
