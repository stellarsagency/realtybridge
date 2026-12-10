export type Role = 'admin' | 'developer' | 'broker'

export type OrgType = 'developer' | 'broker'

export type OrgStatus = 'active' | 'pending' | 'rejected' | 'suspended'

export type Plan = 'Starter' | 'Growth' | 'Enterprise'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: 'Owner' | 'Manager' | 'Agent'
  status: 'active' | 'invited'
}

export interface OrgDoc {
  name: string
  status: 'verified' | 'pending' | 'missing'
  file: string
}

export interface Org {
  id: string
  type: OrgType
  kind: 'company' | 'solo'
  name: string
  rep: string
  reg?: string
  email: string
  phone: string
  city: string
  country: string
  about: string
  verified: boolean
  status: OrgStatus
  rating: number
  ratingCount: number
  dealsClosed: number
  responseHrs: number
  joined: string
  plan: Plan
  planRenews: string
  size: number
  specialties: string[]
  areas: string[]
  languages: string[]
  team: TeamMember[]
  docs: OrgDoc[]
  hue: number
  reason?: string
  submitted?: string
}

export type ProjectStatus = 'draft' | 'pending' | 'live' | 'paused' | 'sold'

export type ProjectType = 'Off-plan' | 'Residential' | 'Commercial' | 'Land'

export interface Project {
  id: string
  devId: string
  name: string
  type: ProjectType
  area: string
  city: string
  stage: string
  handover: string
  commission: number
  priceFrom: number
  priceTo: number
  currency: string
  sizeFrom: number
  sizeTo: number
  beds: string
  desc: string
  amenities: string[]
  images: string[]
  status: ProjectStatus
  createdAt: string
  views: number
  applications: number
  paymentPlan: string[]
  brochure: string
  floorPlans: string
}

export type ApplicationStatus = 'requested' | 'accepted' | 'declined' | 'closed'

export interface Application {
  id: string
  projectId: string
  brokerId: string
  status: ApplicationStatus
  message: string
  at: string
  updatedAt: string
  ratingOpen?: boolean
  rated?: boolean
}

export type AdType = 'Banner' | 'Popup' | 'Event' | 'Webinar'
export type AdStatus = 'live' | 'pending' | 'rejected' | 'paused' | 'ended'

export interface Ad {
  id: string
  devId: string
  type: AdType
  title: string
  placement: string
  start: string
  end: string
  budget: number
  status: AdStatus
  impressions: number
  clicks: number
  note?: string
}

export interface Message {
  id: string
  from: string
  text: string
  at: string
  system?: boolean
  blocked?: boolean
}

export interface Thread {
  id: string
  orgIds: [string, string]
  projectId?: string
  messages: Message[]
  lastAt: string
  unreadFor: string[]
}

export interface Notification {
  id: string
  orgId: string
  kind: 'application' | 'message' | 'approval' | 'campaign' | 'billing' | 'system'
  title: string
  body: string
  at: string
  read: boolean
  link?: string
}

export interface RatingRow {
  id: string
  from: string
  to: string
  projectId?: string
  score: number
  comment: string
  at: string
}

export interface Invoice {
  id: string
  orgId: string
  plan: Plan
  period: string
  amount: number
  status: 'paid' | 'due' | 'overdue'
  date: string
}

export interface ReportRow {
  id: string
  kind: 'Chat' | 'Project' | 'User'
  target: string
  by: string
  reason: string
  status: 'open' | 'resolved'
  at: string
}

export interface AuditRow {
  id: string
  at: string
  actor: string
  role: string
  action: string
  object: string
}

export interface Session {
  role: Role
  orgId: string
  name: string
}

export interface AppState {
  version: number
  orgs: Org[]
  projects: Project[]
  applications: Application[]
  ads: Ad[]
  threads: Thread[]
  notifications: Notification[]
  ratings: RatingRow[]
  invoices: Invoice[]
  reports: ReportRow[]
  audit: AuditRow[]
  saved: Record<string, string[]>
  settings: {
    commissionCap: number
    defaultPlan: Plan
    plans: { name: Plan; price: number; listings: string; features: string[] }[]
    categories: string[]
  }
}
