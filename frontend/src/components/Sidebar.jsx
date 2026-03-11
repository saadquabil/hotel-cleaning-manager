import { useAuth } from '../context/AuthContext'

const ROLE_MENUS = {
  ADMIN: [
    { icon: '▦', label: 'Tableau de bord', tab: 'dashboard' },
    { icon: '🛏', label: 'Chambres', tab: 'chambres' },
    { icon: '👤', label: 'Utilisateurs', tab: 'utilisateurs' },
  ],
  SUPERVISEUR: [
    { icon: '▦', label: 'Tableau de bord', tab: 'dashboard' },
    { icon: '📋', label: 'Tâches', tab: 'taches' },
    { icon: '📌', label: 'Affectations', tab: 'affectations' },
    { icon: '🛏', label: 'Chambres', tab: 'chambres' },
    { icon: '👥', label: 'Agents', tab: 'agents' },
  ],
  AGENT: [
    { icon: '▦', label: 'Tableau de bord', tab: 'dashboard' },
    { icon: '📅', label: 'Mon Planning', tab: 'planning' },
  ],
}

export default function Sidebar({ activeTab, setTab }) {
  const { user, logout } = useAuth()
  const menu = ROLE_MENUS[user?.role] || []

  const initials = user?.nom
    ? user.nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const roleLabel = { ADMIN: 'Administrateur', SUPERVISEUR: 'Superviseur', AGENT: 'Agent' }[user?.role] || ''

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-title">Grand Hôtel</div>
        <div className="sidebar-logo-sub">Gestion du nettoyage</div>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.nom}</div>
          <div className="sidebar-user-role">{roleLabel}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section">Navigation</div>
        {menu.map(item => (
          <button key={item.tab}
            className={`sidebar-link ${activeTab === item.tab ? 'active' : ''}`}
            onClick={() => setTab(item.tab)}>
            <span className="sidebar-link-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-link" onClick={logout} style={{ color: 'var(--danger)', borderRadius: 'var(--radius)' }}>
          <span className="sidebar-link-icon">⎋</span>
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
