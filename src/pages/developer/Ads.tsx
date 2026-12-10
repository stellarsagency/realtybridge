import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays, Eye, Megaphone, MousePointerClick, Pause, Play,
  Plus, RotateCcw, Sparkles, Wallet,
} from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Empty, Field, Modal, Select, StatusBadge, Tabs } from '../../components/UI'
import { useToast } from '../../components/Toast'
import { TODAY } from '../../data'
import { money } from '../../lib'
import type { AdType } from '../../types'

const PLACEMENTS: Record<AdType, string> = {
  Banner: 'Broker discover · top banner',
  Popup: 'Broker app · interstitial',
  Event: 'Broker events · featured',
  Webinar: 'Broker events · online',
}

export function DeveloperAds() {
  const { state, session, createAd, setAdStatus } = useStore()
  const navigate = useNavigate()
  const { push } = useToast()
  const [tab, setTab] = useState('all')
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<AdType>('Banner')
  const [title, setTitle] = useState('')
  const [start, setStart] = useState(TODAY)
  const [end, setEnd] = useState('2026-12-31')
  const [budget, setBudget] = useState('500000')
  const [err, setErr] = useState('')

  const mine = state.ads.filter((a) => a.devId === session?.orgId)
  const rows = mine.filter((a) => tab === 'all' || a.status === tab)
  const live = mine.filter((a) => a.status === 'live')
  const impressions = live.reduce((a, c) => a + c.impressions, 0)
  const clicks = live.reduce((a, c) => a + c.clicks, 0)
  const spend = mine.filter((a) => ['live', 'ended'].includes(a.status)).reduce((a, c) => a + c.budget, 0)

  const submit = () => {
    if (title.trim().length < 10) { setErr('Give the campaign a clear title (10+ characters).'); return }
    if (!(+budget > 0)) { setErr('Enter a budget.'); return }
    if (end < start) { setErr('End date must be after the start date.'); return }
    createAd({ type, title: title.trim(), placement: PLACEMENTS[type], start, end, budget: Number(budget) })
    setOpen(false)
    setTitle('')
    setErr('')
    push('Campaign submitted for moderation.')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Developer workspace · reach</div>
          <h1>Campaigns.</h1>
          <div className="sub">Banner, popup, event and webinar placements shown to verified brokers. All creatives are moderated.</div>
        </div>
        <div className="actions">
          <button className="btn btn-dark" onClick={() => setOpen(true)}><Plus size={15} /> New campaign</button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div className="k">Spend committed</div><div className="v">{money(spend, 'PKR', true)}</div><div className="d"><span>{live.length} campaigns live</span></div></div>
        <div className="stat"><div className="k">Impressions</div><div className="v">{impressions.toLocaleString()}</div><div className="d"><span>across live placements</span></div></div>
        <div className="stat"><div className="k">Clicks</div><div className="v">{clicks.toLocaleString()}</div><div className="d"><span>{((clicks / Math.max(1, impressions)) * 100).toFixed(1)}% click-through</span></div></div>
        <div className="stat"><div className="k">Cost per click</div><div className="v">{clicks ? money(spend / clicks, 'PKR') : '—'}</div><div className="d"><span>blended average</span></div></div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <Tabs value={tab} onChange={setTab} items={[
            { key: 'all', label: 'All', count: mine.length },
            { key: 'live', label: 'Live', count: mine.filter((a) => a.status === 'live').length },
            { key: 'pending', label: 'In review', count: mine.filter((a) => a.status === 'pending').length },
            { key: 'ended', label: 'Ended', count: mine.filter((a) => a.status === 'ended').length },
          ]} />
        </div>
        <div style={{ padding: 16 }}>
          {rows.length === 0 && <Empty icon={<Megaphone size={20} />} title="No campaigns here" text="Create a banner or event to reach brokers." action={<button className="btn btn-dark btn-sm" onClick={() => setOpen(true)}>New campaign</button>} />}
          <div className="grid2" style={{ gap: 12 }}>
            {rows.map((ad) => (
              <div key={ad.id} className="panel" style={{ boxShadow: 'none' }}>
                <div className="panel-body">
                  <div className="row between">
                    <Badge tone="gold">{ad.type}</Badge>
                    <StatusBadge status={ad.status} />
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 19, marginTop: 10, lineHeight: 1.2 }}>{ad.title}</div>
                  <div className="xs muted" style={{ marginTop: 5 }}>{ad.placement}</div>
                  <div className="row wrap xs muted" style={{ gap: 14, marginTop: 10 }}>
                    <span className="row" style={{ gap: 4 }}><CalendarDays size={12} /> {ad.start} → {ad.end}</span>
                    <span className="row" style={{ gap: 4 }}><Wallet size={12} /> {money(ad.budget, 'PKR')}</span>
                  </div>
                  <div className="stat3" style={{ borderTop: '1px solid var(--line)', marginTop: 12, paddingTop: 10 }}>
                    <div><b>{ad.impressions.toLocaleString()}</b><span>Impressions</span></div>
                    <div><b>{ad.clicks.toLocaleString()}</b><span>Clicks</span></div>
                    <div><b>{ad.impressions ? ((ad.clicks / ad.impressions) * 100).toFixed(1) : '0.0'}%</b><span>CTR</span></div>
                  </div>
                  {ad.status === 'pending' && <div className="inline-note" style={{ marginTop: 10 }}><Sparkles size={14} /> In review — usually within one working day.</div>}
                  {ad.status === 'rejected' && <div className="inline-note bad" style={{ marginTop: 10 }}><Megaphone size={14} /> {ad.note || 'Rejected by moderation.'}</div>}
                  <div className="row" style={{ gap: 7, marginTop: 12 }}>
                    {ad.status === 'live' && <button className="btn btn-sm" onClick={() => { setAdStatus(ad.id, 'paused'); push('Campaign paused.') }}><Pause size={12} /> Pause</button>}
                    {ad.status === 'paused' && <button className="btn btn-sm" onClick={() => { setAdStatus(ad.id, 'live'); push('Campaign resumed.') }}><Play size={12} /> Resume</button>}
                    {ad.status === 'rejected' && <button className="btn btn-sm" onClick={() => { setAdStatus(ad.id, 'pending', ''); push('Resubmitted for review.') }}><RotateCcw size={12} /> Resubmit</button>}
                    <span className="grow" />
                    <span className="xs faint">Ref {ad.id}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 16 }}>
        <div className="panel-body" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div className="doc-ic"><Eye size={16} /></div>
          <div className="grow">
            <div className="b sm">Where your campaigns appear</div>
            <div className="xs muted" style={{ marginTop: 2 }}>Banner: Discover top strip · Popup: app open · Event: broker events feed · Webinar: featured online session.</div>
          </div>
          <MousePointerClick size={16} style={{ color: 'var(--gold)' }} />
          <button className="btn btn-sm" onClick={() => navigate('/developer/billing')}>Billing</button>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New campaign"
        sub="Submitted to the platform team for moderation."
        footer={<><button className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-dark" onClick={submit}>Submit campaign</button></>}
      >
        <div className="grid2">
          <Field label="Campaign type">
            <Select value={type} onChange={(v) => setType(v as AdType)}>
              {(['Banner', 'Popup', 'Event', 'Webinar'] as AdType[]).map((t) => <option key={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="Placement">
            <div className="input" style={{ display: 'flex', alignItems: 'center', color: 'var(--muted)', fontSize: 12 }}>{PLACEMENTS[type]}</div>
          </Field>
        </div>
        <Field label="Headline" error={err}>
          <input className="input" placeholder="e.g. Marina Residences — final waterfront release" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <div className="grid2" style={{ marginTop: 12 }}>
          <Field label="Start date"><input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
          <Field label="End date"><input className="input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
        </div>
        <Field label="Budget (PKR)" hint="Charged against your monthly platform invoice once the campaign ends.">
          <input className="input" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </Field>
        <div className="inline-note" style={{ marginTop: 12 }}><Sparkles size={14} /> All campaigns are reviewed before going live. Unverifiable claims are rejected with a reason.</div>
      </Modal>
    </div>
  )
}
