import { useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, Bookmark, Building2, Compass, CreditCard, Flag, Handshake, Inbox,
  LayoutDashboard, LogOut, Megaphone, Menu, MessageSquare, ReceiptText,
  Search, Settings, ShieldCheck, User, Users, BadgeCheck, X,
} from 'lucide-react'
import { useStore } from '../store'
import { Avatar, Badge, Drawer } from './UI'
import { BrandMark } from './BrandMark'
import { ago, cx } from '../lib'

const NAV: Record<string, { to: string; label: string; icon: typeof Compass; end?: boolean }[]> = {
  broker: [
    { to: '/broker/discover', label: 'Discover', icon: Compass },
    { to: '/broker/collaborations', label: 'Collaborations', icon: Handshake },
    { to: '/broker/messages', label: 'Messages', icon: MessageSquare },
    { to: '/broker/saved', label: 'Saved', icon: Bookmark },
    { to: '/broker/profile', label: 'Profile', icon: User },
  ],
  developer: [
    { to: '/developer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/developer/projects', label: 'Projects', icon: Building2 },
    { to: '/developer/requests', label: 'Broker requests', icon: Inbox },
    { to: '/developer/ads', label: 'Campaigns', icon: Megaphone },
    { to: '/developer/messages', label: 'Messages', icon: MessageSquare },
    { to: '/developer/billing', label: 'Billing', icon: CreditCard },
    { to: '/developer/team', label: 'Team', icon: Users },
    { to: '/developer/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/approvals', label: 'Approvals', icon: BadgeCheck },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/ads', label: 'Campaigns', icon: Megaphone },
    { to: '/admin/subscriptions', label: 'Subscriptions', icon: ReceiptText },
    { to: '/admin/reports', label: 'Reports', icon: Flag },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
}

export function Shell() {
  const { session, org, state, logout, markAllNotifications, markNotification } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [notifs, setNotifs] = useState(false)

  if (!session) return null
  const role = session.role
  const me = org()
  const nav = NAV[role]

  const unread = useMemo(
    () => state.notifications.filter((n) => n.orgId === session.orgId && !n.read).length,
    [state.notifications, session.orgId],
  )
  const unreadThreads = state.threads.filter((t) => t.unreadFor.includes(session.orgId)).length
  const myProjectIds = state.projects.filter((p) => p.devId === session.orgId).map((p) => p.id)

  const current = [...nav].sort((a, b) => b.to.length - a.to.length).find((n) =>
    location.pathname === n.to || location.pathname.startsWith(n.to + '/'),
  )
  const roleLabel = role === 'broker' ? 'Broker' : role === 'developer' ? 'Developer' : 'Admin'
  const name = me?.name || session.name
  const rep = me?.rep || session.name
  const hue = me?.hue ?? 5

  return (
    <div className="app-shell">
      <div className={cx('side-overlay', open && 'show')} onClick={() => setOpen(false)} />
      <aside className={cx('sidebar', open && 'open')}>
        <div className="brand" style={{ cursor: 'pointer' }} onClick={() => { navigate(role === 'broker' ? '/broker/discover' : role === 'developer' ? '/developer' : '/admin'); setOpen(false) }}>
          <div className="brand-mark"><BrandMark /></div>
          <div>
            <div className="brand-name">REALTYBRIDGE</div>
            <div className="brand-sub">Private Market</div>
          </div>
          <button className="icon-btn" style={{ marginLeft: 'auto', border: 0, color: '#8d8a80', display: open ? 'grid' : 'none' }} onClick={(e) => { e.stopPropagation(); setOpen(false) }}>
            <X size={16} />
          </button>
        </div>

        <div className="side-scroll">
          <div className="side-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{roleLabel} workspace</span>
            <span style={{ color: '#6f6b61' }}>v1</span>
          </div>
          {nav.map(({ to, label, icon: Icon, end }) => {
            const count = to.endsWith('/messages') && unreadThreads ? unreadThreads
              : to.endsWith('/requests') ? state.applications.filter((a) => a.status === 'requested' && myProjectIds.includes(a.projectId)).length
              : to.endsWith('/approvals') ? state.orgs.filter((o) => o.status === 'pending').length
              : to.endsWith('/ads') && role === 'admin' ? state.ads.filter((a) => a.status === 'pending').length
              : 0
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => cx('nav-link', isActive && 'active')}
                onClick={() => setOpen(false)}
              >
                <Icon size={17} />
                {label}
                {count > 0 && <span className="count">{count}</span>}
              </NavLink>
            )
          })}
        </div>

        <div className="side-foot">
          {role === 'developer' && (
            <div className="plan-card">
              <div className="t">{me?.plan || 'Growth'} plan</div>
              <div className="p">PKR {me?.plan === 'Enterprise' ? '265,000' : me?.plan === 'Growth' ? '115,000' : '60,000'}<span> / month</span></div>
              <div className="a">Renews {me?.planRenews || '—'}</div>
              <button className="btn btn-sm btn-block" style={{ marginTop: 9, borderColor: 'rgba(199,161,101,.35)', color: '#e8e1d3', background: 'rgba(255,255,255,.04)' }} onClick={() => navigate('/developer/billing')}>
                Manage plan
              </button>
            </div>
          )}
          {role === 'broker' && (
            <div className="plan-card">
              <div className="t">Verified partner</div>
              <div className="p">★ {me?.rating.toFixed(1)} <span>· {me?.ratingCount} reviews</span></div>
              <div className="a">{me?.dealsClosed} closed collaborations</div>
            </div>
          )}
          {role === 'admin' && (
            <div className="plan-card">
              <div className="t">Platform</div>
              <div className="p">Control</div>
              <div className="a">RealtyBridge operations</div>
            </div>
          )}
          <div className="user-chip" onClick={() => navigate(`/${role}/profile`)}>
            <Avatar name={name} hue={hue} size="sm" />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="n" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rep}</div>
              <div className="r">{roleLabel} · {role === 'admin' ? 'Platform' : session.orgId}</div>
            </div>
            <button className="icon-btn" style={{ width: 30, height: 30, border: 0, color: '#8d8a80' }} title="Sign out" onClick={(e) => { e.stopPropagation(); logout(); navigate('/login') }}>
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)}><Menu size={18} /></button>
          <div className="crumb">
            <ShieldCheck size={12} /> <span>{roleLabel}</span> <span style={{ color: 'var(--line-strong)' }}>/</span> <b>{current?.label || 'Overview'}</b>
          </div>
          <div className="topbar-space" />
          <button className="icon-btn" title="Search" onClick={() => navigate(role === 'broker' ? '/broker/discover' : role === 'developer' ? '/developer/projects' : '/admin/users')}>
            <Search size={17} />
          </button>
          <button className="icon-btn bell" title="Notifications" onClick={() => setNotifs(true)}>
            <Bell size={17} />
            {unread > 0 && <span className="dot" />}
          </button>
          <button className="row" style={{ border: 0, background: 'none', gap: 9 }} onClick={() => navigate(`/${role}/profile`)}>
            <Avatar name={name} hue={hue} size="sm" />
            <div style={{ textAlign: 'left' }} className="hide-sm">
              <div style={{ fontSize: 11.5, fontWeight: 800 }}>{rep}</div>
              <div style={{ fontSize: 9, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--faint)', fontWeight: 700 }}>{roleLabel}</div>
            </div>
          </button>
        </header>

        <Outlet />
      </div>

      <Drawer open={notifs} onClose={() => setNotifs(false)} title="Notifications">
        <div className="row between" style={{ padding: '12px 18px', borderBottom: '1px solid var(--line)' }}>
          <span className="xs muted">{unread} unread</span>
          <button className="btn btn-sm btn-ghost" onClick={markAllNotifications}>Mark all read</button>
        </div>
        {state.notifications.filter((n) => n.orgId === session.orgId).length === 0 && (
          <div className="empty" style={{ padding: 40 }}>
            <h3>You're all caught up</h3>
            <p>New activity will appear here.</p>
          </div>
        )}
        {state.notifications.filter((n) => n.orgId === session.orgId).map((n) => (
          <div key={n.id} className={cx('notif', !n.read && 'un')} onClick={() => {
            markNotification(n.id)
            setNotifs(false)
            if (n.link) navigate(n.link)
          }}>
            <div className="ic"><Bell size={15} /></div>
            <div className="grow">
              <div className="t">{n.title}</div>
              <div className="b">{n.body}</div>
              <div className="w">{ago(n.at)}</div>
            </div>
            {!n.read && <span className="dot" />}
          </div>
        ))}
      </Drawer>
    </div>
  )
}
