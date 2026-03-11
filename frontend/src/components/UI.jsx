// Badges d'état
export function EtatBadge({ etat }) {
  const map = {
    PROPRE:       ['badge-propre',      '✓ Propre'],
    SALE:         ['badge-sale',        '✗ Sale'],
    EN_COURS:     ['badge-en-cours',    '⟳ En cours'],
    HORS_SERVICE: ['badge-hors-service','⊘ Hors service'],
    PLANIFIEE:    ['badge-planifiee',   '◷ Planifiée'],
    TERMINEE:     ['badge-terminee',    '✓ Terminée'],
    ANNULEE:      ['badge-annulee',     '✗ Annulée'],
  }
  const [cls, label] = map[etat] || ['badge-annulee', etat]
  return <span className={`badge ${cls}`}>{label}</span>
}

export function RoleBadge({ role }) {
  const map = {
    ADMIN:       'badge-admin',
    SUPERVISEUR: 'badge-superviseur',
    AGENT:       'badge-agent',
  }
  return <span className={`badge ${map[role] || ''}`}>{role}</span>
}

export function TypeBadge({ type }) {
  const labels = {
    SIMPLE: '🛏 Simple', DOUBLE: '🛏🛏 Double',
    SUITE: '⭐ Suite', DELUXE: '💎 Deluxe',
    NETTOYAGE_STANDARD: 'Standard', NETTOYAGE_PROFOND: 'Profond',
    REPASSAGE: 'Repassage', DESINFECTION: 'Désinfection',
  }
  return <span style={{ fontSize: '0.82rem' }}>{labels[type] || type}</span>
}

// Modal générique
export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal fade-in">
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// Spinner
export function Spinner() {
  return <div className="loading"><div className="spinner" /><span>Chargement...</span></div>
}

// Empty state
export function EmptyState({ icon = '📭', text = 'Aucun résultat' }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-text">{text}</div>
    </div>
  )
}

// Topbar
export function Topbar({ title, children }) {
  return (
    <div className="topbar">
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-actions">{children}</div>
    </div>
  )
}
