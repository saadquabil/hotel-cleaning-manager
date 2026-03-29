import { useState, useEffect } from 'react'
import { agentAPI } from '../services/api'
import { EtatBadge, TypeBadge, Spinner, EmptyState, Topbar } from '../components/UI'
import { useAuth } from '../context/AuthContext'

export default function AgentView() {
  const { user } = useAuth()
  const [planning, setPlanning] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState('')

  useEffect(() => { loadPlanning() }, [])

  const loadPlanning = async () => {
    setLoading(true)
    try { const { data } = await agentAPI.getPlanning(); setPlanning(data) }
    catch (e) { flash('✗ ' + (e.response?.data?.message || 'Erreur de chargement des données')) }
    finally { setLoading(false) }
  }

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000) }

  const updateStatut = async (tacheId, statut) => {
    setUpdating(tacheId)
    try {
      await agentAPI.updateStatut(tacheId, statut)
      await loadPlanning()
      flash('✓ Statut mis à jour')
    } catch (e) { flash('✗ Erreur lors de la mise à jour') }
    finally { setUpdating(null) }
  }

  const filtered = planning.filter(a =>
    a.chambreNumero.includes(filter) ||
    a.typeTache.toLowerCase().includes(filter.toLowerCase()) ||
    a.statutTache.toLowerCase().includes(filter.toLowerCase())
  )

  const stats = {
    total: planning.length,
    planifiees: planning.filter(a => a.statutTache === 'PLANIFIEE').length,
    enCours: planning.filter(a => a.statutTache === 'EN_COURS').length,
    terminees: planning.filter(a => a.statutTache === 'TERMINEE').length,
  }

  if (loading) return <><Topbar title="Mon Planning" /><div className="page-content"><Spinner /></div></>

  return (
    <>
      <Topbar title="Mon Planning">
        <span style={{ fontSize: '0.8rem', color: 'var(--gris)' }}>Bonjour, {user?.nom}</span>
      </Topbar>
      <div className="page-content">
        {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {/* Stats */}
        <div className="stats-row" style={{ marginBottom: '24px' }}>
          <div className="stat-card">
            <div className="stat-icon gold">📅</div>
            <div><div className="stat-value">{stats.total}</div><div className="stat-label">Tâches assignées</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <div><div className="stat-value">{stats.planifiees}</div><div className="stat-label">À faire</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">⟳</div>
            <div><div className="stat-value">{stats.enCours}</div><div className="stat-label">En cours</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div><div className="stat-value">{stats.terminees}</div><div className="stat-label">Terminées</div></div>
          </div>
        </div>

        {/* Filter */}
        <div className="filter-bar" style={{ marginBottom: '20px' }}>
          <div className="filter-item">
            <label className="filter-label-small">Recherche</label>
            <input className="filter-input" placeholder="Chambre, type, statut..." value={filter} onChange={e => setFilter(e.target.value)} />
          </div>
          <div className="filter-count">{filtered.length} tâche(s)</div>
        </div>

        {/* Planning cards */}
        {filtered.length === 0
          ? <EmptyState icon="📅" text="Aucune tâche dans votre planning" />
          : filtered.map(a => (
            <div key={a.id} className={`planning-card ${a.statutTache.toLowerCase()}`}>
              <div className="planning-card-left">
                <div className="planning-card-num">Chambre {a.chambreNumero}</div>
                <div className="planning-card-meta">
                  <span>🏢 Étage {a.chambreEtage}</span>
                  <span>📅 {new Date(a.dateAffectation).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  <span><TypeBadge type={a.typeTache} /></span>
                  <span><EtatBadge etat={a.etatChambre} /></span>
                </div>
                {a.commentaire && <div className="planning-card-comment">💬 {a.commentaire}</div>}
              </div>
              <div className="planning-card-actions">
                <EtatBadge etat={a.statutTache} />
                {a.statutTache === 'PLANIFIEE' && (
                  <button className="btn btn-outline btn-sm" disabled={updating === a.tacheId}
                    onClick={() => updateStatut(a.tacheId, 'EN_COURS')}>
                    ▶ Démarrer
                  </button>
                )}
                {a.statutTache === 'EN_COURS' && (
                  <button className="btn btn-success btn-sm" disabled={updating === a.tacheId}
                    onClick={() => updateStatut(a.tacheId, 'TERMINEE')}>
                    ✓ Terminer
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </>
  )
}
