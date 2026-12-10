import type { ReactNode } from 'react'
import { X, Inbox, ChevronDown } from 'lucide-react'
import { cx, initials, statusLabel, statusTone } from '../lib'

export function Avatar({ name, hue = 0, size }: { name: string; hue?: number; size?: '' | 'sm' | 'lg' | 'xs' }) {
  return <div className={cx('avatar', size, `hue-${hue % 6}`)}>{initials(name)}</div>
}

export function Badge({ children, tone = 'mute', icon }: { children: ReactNode; tone?: 'ok' | 'warn' | 'bad' | 'info' | 'gold' | 'mute'; icon?: ReactNode }) {
  return <span className={cx('badge', tone)}>{icon}{children}</span>
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
}

import { Spark } from './Charts'

export function Stat({ k, v, d, note, icon, spark }: { k: string; v: ReactNode; d?: string; note?: string; icon?: ReactNode; spark?: number[] }) {
  return (
    <div className="stat">
      <div className="row between">
        <div className="k">{k}</div>
        {icon && <span className="stat-ic">{icon}</span>}
      </div>
      <div className="v">{v}</div>
      {(d || note || spark) && (
        <div className="stat-bottom">
          <div className={cx('d', d?.startsWith('−') && 'down')}>
            {d && <b>{d}</b>}
            {note && <span>{note}</span>}
          </div>
          {spark && <Spark values={spark} />}
        </div>
      )}
    </div>
  )
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="ic">{icon || <Inbox size={20} />}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  )
}

export function Tabs({ items, value, onChange }: { items: { key: string; label: string; count?: number }[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="tabs">
      {items.map((it) => (
        <button key={it.key} className={value === it.key ? 'on' : ''} onClick={() => onChange(it.key)}>
          {it.label}
          {it.count !== undefined && <span className="tabcount">{it.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Pill({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return <button className={cx('pill', active && 'on')} onClick={onClick}>{children}</button>
}

export function Segmented({ value, options, onChange }: { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Modal({ open, onClose, title, sub, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; sub?: string; children: ReactNode; footer?: ReactNode; wide?: boolean
}) {
  if (!open) return null
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={cx('modal', wide && 'wide')}>
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {sub && <div className="sm muted" style={{ marginTop: 4 }}>{sub}</div>}
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: 32, height: 32 }}><X size={15} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer">
        <div className="drawer-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} style={{ width: 32, height: 32 }}><X size={15} /></button>
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  )
}

export function Field({ label, hint, error, children }: { label?: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {hint && !error && <div className="hint">{hint}</div>}
      {error && <div className="err">{error}</div>}
    </div>
  )
}

export function Img({ src, alt, hue = 0 }: { src?: string; alt: string; hue?: number }) {
  return (
    <>
      {src && <img src={src} alt={alt} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />}
      <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: `linear-gradient(135deg, hsl(${hue * 50 + 200} 12% 32%), hsl(${hue * 50 + 30} 18% 24%))` }} />
    </>
  )
}

export function Select({ value, onChange, children, className }: { value: string; onChange: (v: string) => void; children: ReactNode; className?: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <select className={cx('input', className)} value={value} onChange={(e) => onChange(e.target.value)} style={{ paddingRight: 32 }}>
        {children}
      </select>
      <ChevronDown size={13} style={{ position: 'absolute', right: 12, top: 15, color: 'var(--faint)', pointerEvents: 'none' }} />
    </div>
  )
}
