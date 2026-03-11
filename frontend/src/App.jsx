import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import AuthPage from './views/AuthPage'
import AdminView from './views/AdminView'
import SupervisorView from './views/SupervisorView'
import AgentView from './views/AgentView'
import Sidebar from './components/Sidebar'

const ROLE_TABS = {
  ADMIN:       ['dashboard', 'chambres', 'utilisateurs'],
  SUPERVISEUR: ['dashboard', 'taches', 'affectations', 'chambres', 'agents'],
  AGENT:       ['dashboard', 'planning'],
}

function AppContent() {
  const { isAuth, user } = useAuth()
  const [tab, setTab] = useState('dashboard')

  if (!isAuth) return <AuthPage />

  const View = {
    ADMIN: AdminView,
    SUPERVISEUR: SupervisorView,
    AGENT: AgentView,
  }[user?.role] || (() => <div style={{ padding: 40 }}>Rôle inconnu</div>)

  return (
    <div className="app-layout">
      <Sidebar activeTab={tab} setTab={setTab} />
      <div className="main-content">
        <View activeTab={tab} setTab={setTab} />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
