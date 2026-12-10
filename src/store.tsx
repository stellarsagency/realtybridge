import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEMO, seed, TODAY } from './data'
import { checkContactDetails, hashHue, uid } from './lib'
import type {
  Ad, AdType, AppState, Application, Notification, Org, Plan, Project, Role, Session, TeamMember,
} from './types'

const KEY = 'rb_state_v3'
const SESSION_KEY = 'rb_session_v3'

const loadState = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed.version === 3) return parsed
    }
  } catch { /* ignore */ }
  return seed()
}

const loadSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch { return null }
}

type ProjectInput = Omit<Project, 'id' | 'views' | 'applications' | 'createdAt'>

interface Store {
  state: AppState
  session: Session | null
  login: (role: Role) => void
  logout: () => void
  reset: () => void
  org: (id?: string) => Org | undefined
  apply: (projectId: string, message: string) => void
  respond: (applicationId: string, accept: boolean) => void
  toggleSaved: (projectId: string) => void
  createProject: (p: ProjectInput) => string
  updateProject: (id: string, p: Partial<Project>) => void
  setProjectStatus: (id: string, status: Project['status']) => void
  createAd: (a: Pick<Ad, 'type' | 'title' | 'placement' | 'start' | 'end' | 'budget'>) => void
  setAdStatus: (id: string, status: Ad['status'], note?: string) => void
  sendMessage: (threadId: string, text: string) => { ok: boolean; reason?: string }
  startThread: (otherOrgId: string, projectId?: string) => string
  markThreadRead: (threadId: string) => void
  markAllNotifications: () => void
  markNotification: (id: string) => void
  approveOrg: (id: string) => void
  rejectOrg: (id: string, reason: string) => void
  rate: (toOrgId: string, score: number, comment: string, projectId?: string, applicationId?: string) => void
  inviteMember: (m: Omit<TeamMember, 'id' | 'status'>) => void
  removeMember: (id: string) => void
  updateOrg: (id: string, patch: Partial<Org>) => void
  registerOrg: (input: {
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
  }) => string
  changePlan: (plan: Plan) => void
  resolveReport: (id: string) => void
  addReport: (kind: 'Chat' | 'Project' | 'User', target: string, by: string, reason: string) => void
}

const Ctx = createContext<Store | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [session, setSession] = useState<Session | null>(loadSession)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])

  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      else localStorage.removeItem(SESSION_KEY)
    } catch { /* ignore */ }
  }, [session])

  const org = (id?: string) => state.orgs.find((o) => o.id === (id || session?.orgId))

  const notify = (s: AppState, n: Omit<Notification, 'id' | 'read' | 'at'>) => {
    s.notifications.unshift({ ...n, id: uid('N'), read: false, at: new Date().toISOString().slice(0, 16) })
  }

  const audit = (s: AppState, action: string, object: string) => {
    s.audit.unshift({
      id: uid('AU'),
      at: new Date().toISOString().slice(0, 16),
      actor: session?.name || 'System',
      role: session?.role === 'admin' ? 'Admin' : session?.role === 'broker' ? 'Broker' : 'Developer',
      action,
      object,
    })
  }

  const login = (role: Role) => {
    const d = DEMO[role]
    setSession({ role: d.role, orgId: d.orgId, name: d.name })
  }

  const logout = () => setSession(null)

  const reset = () => {
    setState(seed())
    setSession(null)
  }

  const apply = (projectId: string, message: string) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const project = s.projects.find((p) => p.id === projectId)
      if (!project) return prev
      const exists = s.applications.find(
        (a) => a.projectId === projectId && a.brokerId === session.orgId && a.status !== 'declined',
      )
      if (exists) return prev
      const app: Application = {
        id: uid('A'),
        projectId,
        brokerId: session.orgId,
        status: 'requested',
        message,
        at: new Date().toISOString().slice(0, 16),
        updatedAt: new Date().toISOString().slice(0, 16),
      }
      s.applications.unshift(app)
      project.applications += 1
      notify(s, {
        orgId: project.devId,
        kind: 'application',
        title: 'New collaboration request',
        body: `${org(session.orgId)?.name} requested access to ${project.name}.`,
        link: '/developer/requests',
      })
      audit(s, 'Collaboration requested', `${project.name} (${project.id})`)
      return s
    })
  }

  const respond = (applicationId: string, accept: boolean) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const app = s.applications.find((a) => a.id === applicationId)
      if (!app) return prev
      const project = s.projects.find((p) => p.id === app.projectId)
      if (!project) return prev
      app.status = accept ? 'accepted' : 'declined'
      app.updatedAt = new Date().toISOString().slice(0, 16)
      const broker = s.orgs.find((o) => o.id === app.brokerId)
      notify(s, {
        orgId: app.brokerId,
        kind: 'application',
        title: accept ? 'Collaboration accepted' : 'Collaboration declined',
        body: accept
          ? `${org(session?.orgId)?.name} accepted your request on ${project.name}.`
          : `${org(session?.orgId)?.name} declined your request on ${project.name}.`,
        link: '/broker/collaborations',
      })
      if (accept) {
        let thread = s.threads.find(
          (t) => t.orgIds.includes(app.brokerId) && t.orgIds.includes(project.devId),
        )
        if (!thread) {
          thread = {
            id: uid('T'),
            orgIds: [project.devId, app.brokerId],
            projectId: project.id,
            messages: [],
            lastAt: new Date().toISOString().slice(0, 16),
            unreadFor: [],
          }
          s.threads.unshift(thread)
        }
        thread.messages.push({
          id: uid('M'),
          from: 'system',
          text: `Collaboration accepted. ${project.commission}% commission on ${project.name} is confirmed in writing for ${broker?.name}.`,
          at: new Date().toISOString().slice(0, 16),
          system: true,
        })
        thread.lastAt = new Date().toISOString().slice(0, 16)
        audit(s, 'Collaboration accepted', `${project.name} · ${project.commission}%`)
      } else {
        audit(s, 'Collaboration declined', `${project.name}`)
      }
      return s
    })
  }

  const toggleSaved = (projectId: string) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const list = s.saved[session.orgId] || []
      s.saved[session.orgId] = list.includes(projectId)
        ? list.filter((id) => id !== projectId)
        : [...list, projectId]
      return s
    })
  }

  const createProject = (p: ProjectInput) => {
    const id = uid('P')
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      s.projects.unshift({
        ...p,
        id,
        views: 0,
        applications: 0,
        createdAt: TODAY,
      })
      audit(s, 'Project created', `${p.name} (${id})`)
      return s
    })
    return id
  }

  const updateProject = (id: string, patch: Partial<Project>) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const p = s.projects.find((x) => x.id === id)
      if (p) Object.assign(p, patch)
      audit(s, 'Project updated', `${p?.name} (${id})`)
      return s
    })
  }

  const setProjectStatus = (id: string, status: Project['status']) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const p = s.projects.find((x) => x.id === id)
      if (p) p.status = status
      audit(s, 'Project status changed', `${p?.name} → ${status}`)
      return s
    })
  }

  const createAd = (a: Pick<Ad, 'type' | 'title' | 'placement' | 'start' | 'end' | 'budget'>) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const devId = session?.orgId || 'D1'
      s.ads.unshift({
        ...a,
        id: uid('AD'),
        devId,
        status: 'pending',
        impressions: 0,
        clicks: 0,
        note: '',
      })
      notify(s, {
        orgId: 'ADMIN' as string,
        kind: 'campaign',
        title: 'New campaign awaiting review',
        body: `${org(devId)?.name} submitted “${a.title}”.`,
        link: '/admin/ads',
      })
      audit(s, 'Campaign submitted', a.title)
      return s
    })
  }

  const setAdStatus = (id: string, status: Ad['status'], note?: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const ad = s.ads.find((x) => x.id === id)
      if (ad) {
        ad.status = status
        if (note !== undefined) ad.note = note
      }
      audit(s, `Campaign ${status}`, ad?.title || id)
      return s
    })
  }

  const sendMessage = (threadId: string, text: string) => {
    const clean = text.trim()
    if (!clean) return { ok: false, reason: 'Write a message first.' }
    const check = checkContactDetails(clean)
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const t = s.threads.find((x) => x.id === threadId)
      if (!t || !session) return prev
      const at = new Date().toISOString().slice(0, 16)
      if (check.blocked) {
        t.messages.push({
          id: uid('M'),
          from: 'system',
          text: `Message blocked. ${check.reason}`,
          at,
          system: true,
          blocked: true,
        })
        s.reports.unshift({
          id: uid('RP'),
          kind: 'Chat',
          target: `Thread ${t.id}`,
          by: 'System · contact filter',
          reason: `Attempted to share contact details: “${clean.slice(0, 60)}”`,
          status: 'open',
          at,
        })
        audit(s, 'Contact detail blocked in chat', t.id)
        return s
      }
      t.messages.push({ id: uid('M'), from: session.orgId, text: clean, at })
      t.lastAt = at
      const other = t.orgIds.find((x) => x !== session.orgId)
      if (other && !t.unreadFor.includes(other)) t.unreadFor.push(other)
      if (other) {
        notify(s, {
          orgId: other,
          kind: 'message',
          title: `New message from ${org(session.orgId)?.name}`,
          body: clean.length > 80 ? clean.slice(0, 80) + '…' : clean,
          link: session.role === 'broker' ? '/developer/messages' : '/broker/messages',
        })
      }
      return s
    })
    return check.blocked ? { ok: false, reason: check.reason } : { ok: true }
  }

  const startThread = (otherOrgId: string, projectId?: string) => {
    const me = session?.orgId || ''
    const existing = state.threads.find(
      (t) => t.orgIds.includes(me) && t.orgIds.includes(otherOrgId) && (!projectId || t.projectId === projectId),
    )
    if (existing) return existing.id
    const id = uid('T')
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      s.threads.unshift({
        id,
        orgIds: [me, otherOrgId],
        projectId,
        messages: [],
        lastAt: new Date().toISOString().slice(0, 16),
        unreadFor: [],
      })
      return s
    })
    return id
  }

  const markThreadRead = (threadId: string) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const t = s.threads.find((x) => x.id === threadId)
      if (t) t.unreadFor = t.unreadFor.filter((id) => id !== session.orgId)
      return s
    })
  }

  const markAllNotifications = () => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      s.notifications.forEach((n) => { if (n.orgId === session.orgId) n.read = true })
      return s
    })
  }

  const markNotification = (id: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const n = s.notifications.find((x) => x.id === id)
      if (n) n.read = true
      return s
    })
  }

  const approveOrg = (id: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === id)
      if (o) {
        o.status = 'active'
        o.verified = true
        o.docs = o.docs.map((d) => ({ ...d, status: 'verified' }))
      }
      audit(s, 'Organization approved', `${o?.name} (${id})`)
      return s
    })
  }

  const rejectOrg = (id: string, reason: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === id)
      if (o) {
        o.status = 'rejected'
        o.reason = reason
      }
      audit(s, 'Organization rejected', `${o?.name} (${id})`)
      return s
    })
  }

  const rate = (toOrgId: string, score: number, comment: string, projectId?: string, applicationId?: string) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const target = s.orgs.find((o) => o.id === toOrgId)
      if (!target) return prev
      if (s.ratings.some((r) => r.from === session.orgId && r.to === toOrgId && r.projectId === projectId)) return prev
      s.ratings.unshift({
        id: uid('R'),
        from: session.orgId,
        to: toOrgId,
        projectId,
        score,
        comment,
        at: new Date().toISOString().slice(0, 16),
      })
      const all = s.ratings.filter((r) => r.to === toOrgId)
      target.rating = Math.round((all.reduce((a, r) => a + r.score, 0) / all.length) * 10) / 10
      target.ratingCount = all.length
      if (applicationId) {
        const app = s.applications.find((a) => a.id === applicationId)
        if (app) { app.rated = true; app.ratingOpen = false }
      }
      notify(s, {
        orgId: toOrgId,
        kind: 'system',
        title: 'New rating received',
        body: `${org(session.orgId)?.name} rated your collaboration ${score}/5.`,
        link: session.role === 'broker' ? '/developer/profile' : '/broker/profile',
      })
      audit(s, 'Rating submitted', `${target.name} · ${score}/5`)
      return s
    })
  }

  const inviteMember = (m: Omit<TeamMember, 'id' | 'status'>) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === session.orgId)
      if (o) o.team.push({ ...m, id: uid('TM'), status: 'invited' })
      audit(s, 'Team member invited', `${m.name} · ${m.role}`)
      return s
    })
  }

  const removeMember = (id: string) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === session.orgId)
      if (o) o.team = o.team.filter((t) => t.id !== id)
      audit(s, 'Team member removed', id)
      return s
    })
  }

  const updateOrg = (id: string, patch: Partial<Org>) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === id)
      if (o) Object.assign(o, patch)
      audit(s, 'Profile updated', o?.name || id)
      return s
    })
  }

  const registerOrg = (input: {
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
  }) => {
    const id = uid(input.role === 'broker' ? 'B' : 'D')
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const org: Org = {
        id,
        type: input.role,
        kind: input.kind,
        name: input.name,
        rep: input.rep,
        reg: input.licence,
        email: input.email,
        phone: input.phone,
        city: input.city,
        country: input.role === 'broker' ? 'Pakistan' : 'UAE',
        about: input.about,
        verified: false,
        status: 'pending',
        rating: 0,
        ratingCount: 0,
        dealsClosed: 0,
        responseHrs: 0,
        joined: TODAY,
        plan: s.settings.defaultPlan,
        planRenews: '',
        size: 1,
        specialties: [],
        areas: [input.city],
        languages: ['English'],
        hue: hashHue(input.name),
        docs: input.docs.map((d) => ({
          name: d,
          status: 'pending',
          file: d.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf',
        })),
        team: [{ id: uid('TM'), name: input.rep, email: input.email, role: 'Owner', status: 'active' }],
        submitted: new Date().toISOString().slice(0, 16),
      }
      s.orgs.unshift(org)
      notify(s, {
        orgId: 'ADMIN',
        kind: 'approval',
        title: 'New partner application',
        body: `${input.name} applied as a ${input.role}. ${input.docs.length} documents uploaded.`,
        link: '/admin/approvals',
      })
      audit(s, 'Self-registration submitted', `${input.name} (${id})`)
      return s
    })
    return id
  }

  const changePlan = (plan: Plan) => {
    if (!session) return
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const o = s.orgs.find((x) => x.id === session.orgId)
      if (o) o.plan = plan
      audit(s, 'Subscription plan changed', plan)
      return s
    })
  }

  const resolveReport = (id: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      const r = s.reports.find((x) => x.id === id)
      if (r) r.status = 'resolved'
      audit(s, 'Report resolved', id)
      return s
    })
  }

  const addReport = (kind: 'Chat' | 'Project' | 'User', target: string, by: string, reason: string) => {
    setState((prev) => {
      const s: AppState = structuredClone(prev)
      s.reports.unshift({
        id: uid('RP'), kind, target, by, reason, status: 'open',
        at: new Date().toISOString().slice(0, 16),
      })
      audit(s, 'Report submitted', target)
      return s
    })
  }

  const value = useMemo<Store>(() => ({
    state, session, login, logout, reset, org,
    apply, respond, toggleSaved, createProject, updateProject, setProjectStatus,
    createAd, setAdStatus, sendMessage, startThread, markThreadRead,
    markAllNotifications, markNotification, approveOrg, rejectOrg, rate,
    inviteMember, removeMember, updateOrg, registerOrg, changePlan, resolveReport, addReport,
  }), [state, session])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside AppProvider')
  return ctx
}
