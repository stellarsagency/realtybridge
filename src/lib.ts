export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ')

export const money = (n: number, cur = 'PKR', compact = false) => {
  if (n == null || isNaN(n)) return '—'
  const trim = (v: number) => {
    const abs = Math.abs(v)
    const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2
    return String(Number(v.toFixed(digits)))
  }
  if (compact) {
    if (cur === 'PKR') {
      if (Math.abs(n) >= 1e7) return `PKR ${trim(n / 1e7)} Cr`
      if (Math.abs(n) >= 1e5) return `PKR ${trim(n / 1e5)} Lac`
      if (Math.abs(n) >= 1e3) return `PKR ${Math.round(n / 1e3)}K`
      return `PKR ${Math.round(n)}`
    }
    if (Math.abs(n) >= 1e6) return `${cur} ${(n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 2).replace(/\.?0+$/, '')}M`
    if (Math.abs(n) >= 1e3) return `${cur} ${Math.round(n / 1e3)}K`
  }
  return `${cur} ${Math.round(n).toLocaleString('en-US')}`
}

export const pct = (n: number) => `${Number(n).toFixed(n % 1 === 0 ? 0 : 2)}%`

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const date = (s?: string, withTime = false) => {
  if (!s) return '—'
  const d = new Date(s.length > 10 ? s : s + 'T00:00')
  if (isNaN(d.getTime())) return s
  let out = `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`
  if (withTime && s.length > 10) out += `, ${s.slice(11, 16)}`
  return out
}

export const ago = (s?: string) => {
  if (!s) return ''
  const t = new Date(s.length > 10 ? s : s + 'T12:00').getTime()
  if (isNaN(t)) return ''
  const mins = Math.max(0, Math.round((Date.now() - t) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.round(hrs / 24)
  if (days < 30) return `${days}d ago`
  return date(s)
}

export const initials = (name: string) => {
  const words = String(name).replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean)
  return ((words[0] || '?')[0] + ((words[1] || '')[0] || '')).toUpperCase()
}

export const titleCase = (s: string) =>
  String(s).replace(/(^|\s|-)\S/g, (c) => c.toUpperCase())

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
const URL = /(?:https?:\/\/|www\.)\S+/i
const PHONE_CANDIDATE = /(?:\+?\d[\d\s().-]{6,}\d)/g

const looksLikePhone = (text: string) => {
  const candidates = text.match(PHONE_CANDIDATE) || []
  return candidates.some((c) => c.replace(/\D/g, '').length >= 10)
}

export type ContactCheck = { blocked: boolean; reason?: string }

export const checkContactDetails = (text: string): ContactCheck => {
  if (EMAIL.test(text)) return { blocked: true, reason: 'Email addresses cannot be shared. Keep conversations inside RealtyBridge.' }
  if (URL.test(text)) return { blocked: true, reason: 'Links cannot be shared. Use the marketing kit instead.' }
  if (looksLikePhone(text)) return { blocked: true, reason: 'Phone numbers are hidden. Use in-platform chat or request a call through the developer.' }
  return { blocked: false }
}

export const statusTone = (status: string): 'ok' | 'warn' | 'bad' | 'info' | 'mute' => {
  const s = status.toLowerCase()
  if (['live', 'active', 'accepted', 'verified', 'paid', 'approved', 'closed-won'].includes(s)) return 'ok'
  if (['pending', 'requested', 'due', 'review', 'scheduled'].includes(s)) return 'warn'
  if (['rejected', 'declined', 'overdue', 'suspended', 'disputed', 'failed'].includes(s)) return 'bad'
  if (['paused', 'draft', 'ended', 'closed', 'cancelled', 'invited'].includes(s)) return 'mute'
  return 'info'
}

export const statusLabel = (s: string) => {
  const map: Record<string, string> = {
    live: 'Live',
    pending: 'In review',
    draft: 'Draft',
    paused: 'Paused',
    sold: 'Sold',
    requested: 'Requested',
    accepted: 'Accepted',
    declined: 'Declined',
    closed: 'Closed',
    active: 'Active',
    rejected: 'Rejected',
    overdue: 'Overdue',
    due: 'Due',
    paid: 'Paid',
    open: 'Open',
    resolved: 'Resolved',
    ended: 'Ended',
    invited: 'Invited',
    missing: 'Missing',
    verified: 'Verified',
  }
  return map[String(s).toLowerCase()] || titleCase(String(s))
}

export const hashHue = (s: string) => {
  let h = 0
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % 6
}

export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8).toUpperCase()

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
