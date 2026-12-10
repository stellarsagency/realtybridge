import { useId } from 'react'

const buildPath = (values: number[], w: number, h: number, pad = 4) => {
  if (!values.length) return { line: '', area: '' }
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const span = max - min || 1
  const step = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0
  const pts = values.map((v, i) => [pad + i * step, h - pad - ((v - min) / span) * (h - pad * 2)])
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`
  return { line, area, pts }
}

export function AreaChart({ values, labels, height = 180, color = '#a98346', fill = 'rgba(169,131,70,0.12)' }: {
  values: number[]; labels?: string[]; height?: number; color?: string; fill?: string
}) {
  const id = useId().replace(/:/g, '')
  const w = 600
  const h = height
  const { line, area, pts } = buildPath(values, w, h, 8)
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height }}>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fill} />
            <stop offset="100%" stopColor="rgba(169,131,70,0)" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" y1={h * f} x2={w} y2={h * f} stroke="#eae3d4" strokeWidth="1" />
        ))}
        <path d={area} fill={`url(#g-${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        {pts && pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 3 : 2} fill={i === pts.length - 1 ? color : '#fbf8f1'} stroke={color} strokeWidth="1.4" />
        ))}
      </svg>
      {labels && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          {labels.map((l) => <span key={l} style={{ fontSize: 9.5, color: 'var(--faint)', fontWeight: 700, letterSpacing: '.06em' }}>{l}</span>)}
        </div>
      )}
    </div>
  )
}

export function Bars({ items, height = 160, color = '#a98346' }: { items: { label: string; value: number }[]; height?: number; color?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height, paddingTop: 8 }}>
      {items.map((it) => (
        <div key={it.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
          <div style={{ fontSize: 9.5, fontFamily: 'var(--mono)', color: 'var(--muted)' }}>{it.value}</div>
          <div style={{
            width: '100%', maxWidth: 34, height: `${Math.max(4, (it.value / max) * 100)}%`,
            background: `linear-gradient(180deg, ${color}, #cbb083)`, borderRadius: '4px 4px 2px 2px',
          }} />
          <div style={{ fontSize: 9, color: 'var(--faint)', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>{it.label}</div>
        </div>
      ))}
    </div>
  )
}

export function Spark({ values, color = '#2f6b50' }: { values: number[]; color?: string }) {
  const { line } = buildPath(values, 90, 28, 2)
  return (
    <svg width="72" height="22" viewBox="0 0 90 28" className="spark">
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Progress({ value, color = 'var(--gold)' }: { value: number; color?: string }) {
  return (
    <div style={{ height: 5, background: '#e9e2d3', borderRadius: 99, overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, Math.max(0, value))}%`, height: '100%', background: color, borderRadius: 99 }} />
    </div>
  )
}
