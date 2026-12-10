import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppProvider, useStore } from './store'
import { ToastProvider } from './components/Toast'
import { Shell } from './components/Shell'
import { Landing } from './pages/Landing'
import { Auth } from './pages/Auth'
import { Register } from './pages/Register'
import { Discover } from './pages/broker/Discover'
import { BrokerProjectDetail } from './pages/broker/ProjectDetail'
import { Collaborations } from './pages/broker/Collaborations'
import { Saved } from './pages/broker/Saved'
import { Chat } from './pages/Chat'
import { Profile } from './pages/Profile'
import { Kit } from './pages/Kit'
import { DeveloperDashboard } from './pages/developer/Dashboard'
import { DeveloperProjects } from './pages/developer/Projects'
import { ProjectForm } from './pages/developer/ProjectForm'
import { DeveloperProjectView } from './pages/developer/ProjectView'
import { DeveloperRequests } from './pages/developer/Requests'
import { DeveloperAds } from './pages/developer/Ads'
import { DeveloperBilling } from './pages/developer/Billing'
import { DeveloperTeam } from './pages/developer/Team'
import { AdminOverview } from './pages/admin/Overview'
import { AdminApprovals } from './pages/admin/Approvals'
import { AdminUsers } from './pages/admin/Users'
import { AdminAds } from './pages/admin/Ads'
import { AdminSubscriptions } from './pages/admin/Subscriptions'
import { AdminReports } from './pages/admin/Reports'
import { AdminSettings } from './pages/admin/Settings'
import type { Role } from './types'

const home = (role: Role) => role === 'admin' ? '/admin' : role === 'developer' ? '/developer' : '/broker/discover'

function RequireRole({ role }: { role: Role }) {
  const { session } = useStore()
  if (!session) return <Navigate to="/login" replace />
  if (session.role !== role) return <Navigate to={home(session.role)} replace />
  return <Outlet />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth />} />
      <Route path="/register" element={<Register />} />
      <Route path="/kit/:id" element={<Kit />} />

      <Route element={<RequireRole role="broker" />}>
        <Route element={<Shell />}>
          <Route path="/broker" element={<Navigate to="/broker/discover" replace />} />
          <Route path="/broker/discover" element={<Discover />} />
          <Route path="/broker/projects/:id" element={<BrokerProjectDetail />} />
          <Route path="/broker/collaborations" element={<Collaborations />} />
          <Route path="/broker/messages" element={<Chat />} />
          <Route path="/broker/saved" element={<Saved />} />
          <Route path="/broker/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<RequireRole role="developer" />}>
        <Route element={<Shell />}>
          <Route path="/developer" element={<DeveloperDashboard />} />
          <Route path="/developer/projects" element={<DeveloperProjects />} />
          <Route path="/developer/projects/new" element={<ProjectForm />} />
          <Route path="/developer/projects/:id" element={<DeveloperProjectView />} />
          <Route path="/developer/projects/:id/edit" element={<ProjectForm />} />
          <Route path="/developer/requests" element={<DeveloperRequests />} />
          <Route path="/developer/ads" element={<DeveloperAds />} />
          <Route path="/developer/messages" element={<Chat />} />
          <Route path="/developer/billing" element={<DeveloperBilling />} />
          <Route path="/developer/team" element={<DeveloperTeam />} />
          <Route path="/developer/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<RequireRole role="admin" />}>
        <Route element={<Shell />}>
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/approvals" element={<AdminApprovals />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/ads" element={<AdminAds />} />
          <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </AppProvider>
    </ToastProvider>
  )
}
