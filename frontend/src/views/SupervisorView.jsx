import { useState, useEffect, useMemo } from 'react'
import { supervisorAPI, extractError, extractFieldErrors } from '../services/api'
import { EtatBadge, TypeBadge, Modal, Spinner, EmptyState, Topbar } from '../components/UI'

export default function SupervisorView({ activeTab: tab, setTab }) {
  const [taches, setTaches] = useState([])
  const [affectations, setAffectations] = useState([])
  const [chambres, setChambres] = useState([])
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState('')

  const today = useMemo(() => {
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().split('T')[0]
  }, [])

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [t, a, c, ag] = await Promise.all([
        supervisorAPI.getTaches(),
        supervisorAPI.getAffectations(),
        supervisorAPI.getChambres(),
        supervisorAPI.getAgents(),
      ])
      setTaches(t.data)
      setAffectations(a.data)
      setChambres(c.data)
      setAgents(ag.data)
    } catch (e) {
      flash('✗ ' + extractError(e, 'Erreur de chargement des donnees'))
    } finally {
      setLoading(false)
    }
  }

  const flash = (m) => {
    setMsg(m)
    setTimeout(() => setMsg(''), 4000)
  }

  const openTacheModal = () => {
    setFormErrors({})
    setModal({ type: 'tache' })
    setForm({ typeTache: 'NETTOYAGE_STANDARD', date: today, chambreId: '' })
  }

  const openAffectationModal = () => {
    setFormErrors({})
    setModal({ type: 'affectation' })
    setForm({ dateAffectation: today, agentId: '', tacheId: '', commentaire: '' })
  }

  const saveTache = async () => {
    const errors = {}
    if (!form.date) errors.date = 'Champ obligatoire'
    if (form.date && form.date < today) errors.date = 'La date ne peut pas etre dans le passe'
    if (!form.typeTache) errors.typeTache = 'Champ obligatoire'
    if (!form.chambreId) errors.chambreId = 'Champ obligatoire'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setSaving(true)
    setFormErrors({})
    try {
      await supervisorAPI.createTache({ ...form, chambreId: +form.chambreId })
      await loadAll()
      setModal(null)
      flash('✓ Tache creee')
    } catch (e) {
      setFormErrors(extractFieldErrors(e))
      flash('✗ ' + extractError(e, 'Erreur'))
    } finally {
      setSaving(false)
    }
  }

  const saveAffectation = async () => {
    const errors = {}
    if (!form.dateAffectation) errors.dateAffectation = 'Champ obligatoire'
    if (form.dateAffectation && form.dateAffectation < today) errors.dateAffectation = 'La date ne peut pas etre dans le passe'
    if (!form.agentId) errors.agentId = 'Champ obligatoire'
    if (!form.tacheId) errors.tacheId = 'Champ obligatoire'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setSaving(true)
    setFormErrors({})
    try {
      await supervisorAPI.createAffectation({
        ...form,
        agentId: +form.agentId,
        tacheId: +form.tacheId,
      })
      await loadAll()
      setModal(null)
      flash('✓ Affectation creee')
    } catch (e) {
      setFormErrors(extractFieldErrors(e))
      flash('✗ ' + extractError(e, 'Erreur'))
    } finally {
      setSaving(false)
    }
  }

  const filteredA = affectations.filter(a =>
    a.agentNom.toLowerCase().includes(filter.toLowerCase()) ||
    a.chambreNumero.toLowerCase().includes(filter.toLowerCase())
  )

  const tachesAffectables = taches.filter(t => t.statut !== 'TERMINEE' && t.statut !== 'ANNULEE')

  const stats = {
    taches: taches.length,
    planifiees: taches.filter(t => t.statut === 'PLANIFIEE').length,
    enCours: taches.filter(t => t.statut === 'EN_COURS').length,
    terminees: taches.filter(t => t.statut === 'TERMINEE').length,
    affectations: affectations.length,
  }

  if (loading) return <><Topbar title="Supervision" /><div className="page-content"><Spinner /></div></>

  return (
    <>
      <Topbar title="Supervision" />
      <div className="page-content">
        {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        <div className="tabs">
          {[['dashboard', 'Tableau de bord'], ['taches', 'Taches'], ['affectations', 'Affectations'], ['chambres', 'Chambres'], ['agents', 'Agents']].map(([t, l]) => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        {tab === 'dashboard' && (
          <div className="fade-in">
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-icon gold">📋</div>
                <div><div className="stat-value">{stats.taches}</div><div className="stat-label">Taches totales</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <div><div className="stat-value">{stats.planifiees}</div><div className="stat-label">Planifiees</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">⟳</div>
                <div><div className="stat-value">{stats.enCours}</div><div className="stat-label">En cours</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <div><div className="stat-value">{stats.terminees}</div><div className="stat-label">Terminees</div></div>
              </div>
            </div>
            <div className="stats-row" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
              <div className="stat-card">
                <div className="stat-icon gold">📌</div>
                <div><div className="stat-value">{stats.affectations}</div><div className="stat-label">Affectations</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">👥</div>
                <div><div className="stat-value">{agents.length}</div><div className="stat-label">Agents disponibles</div></div>
              </div>
            </div>
          </div>
        )}

        {tab === 'taches' && (
          <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button className="btn btn-gold" onClick={openTacheModal}>
                + Nouvelle tache
              </button>
            </div>
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Chambre</th><th>Type</th><th>Statut</th></tr></thead>
                  <tbody>
                    {taches.length === 0
                      ? <tr><td colSpan={4}><EmptyState icon="📋" text="Aucune tache" /></td></tr>
                      : taches.map(t => (
                        <tr key={t.id}>
                          <td>{new Date(t.date).toLocaleDateString('fr-FR')}</td>
                          <td><strong>Ch. {t.chambreNumero}</strong> — Et. {t.chambreEtage}</td>
                          <td><TypeBadge type={t.typeTache} /></td>
                          <td><EtatBadge etat={t.statut} /></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'affectations' && (
          <div className="fade-in">
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label-small">Recherche</label>
                <input className="filter-input" placeholder="Agent ou chambre..." value={filter} onChange={e => setFilter(e.target.value)} />
              </div>
              <div className="filter-count">{filteredA.length} affectation(s)</div>
              <div style={{ marginLeft: 'auto' }}>
                <button className="btn btn-gold" onClick={openAffectationModal}>
                  + Nouvelle affectation
                </button>
              </div>
            </div>
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Agent</th><th>Chambre</th><th>Tache</th><th>Statut</th><th>Commentaire</th></tr></thead>
                  <tbody>
                    {filteredA.length === 0
                      ? <tr><td colSpan={6}><EmptyState icon="📌" text="Aucune affectation" /></td></tr>
                      : filteredA.map(a => (
                        <tr key={a.id}>
                          <td>{new Date(a.dateAffectation).toLocaleDateString('fr-FR')}</td>
                          <td><strong>{a.agentNom}</strong><br /><span style={{ fontSize: '0.75rem', color: 'var(--gris)' }}>{a.agentEmail}</span></td>
                          <td>Ch. {a.chambreNumero} — Et. {a.chambreEtage}</td>
                          <td><TypeBadge type={a.typeTache} /></td>
                          <td><EtatBadge etat={a.statutTache} /></td>
                          <td style={{ color: 'var(--gris)', fontStyle: 'italic', fontSize: '0.82rem' }}>{a.commentaire || '—'}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'chambres' && (
          <div className="fade-in">
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>N°</th><th>Etage</th><th>Type</th><th>Etat</th></tr></thead>
                  <tbody>
                    {chambres.map(c => (
                      <tr key={c.id}>
                        <td><strong>{c.numero}</strong></td>
                        <td>Etage {c.etage}</td>
                        <td><TypeBadge type={c.type} /></td>
                        <td><EtatBadge etat={c.etat} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'agents' && (
          <div className="fade-in">
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Nom</th><th>Email</th><th>Role</th></tr></thead>
                  <tbody>
                    {agents.length === 0
                      ? <tr><td colSpan={3}><EmptyState icon="👥" text="Aucun agent" /></td></tr>
                      : agents.map(a => (
                        <tr key={a.id}>
                          <td><strong>{a.nom}</strong></td>
                          <td style={{ color: 'var(--gris)', fontSize: '0.85rem' }}>{a.email}</td>
                          <td>{a.role}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {modal?.type === 'tache' && (
        <Modal title="Nouvelle tache" onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveTache} disabled={saving}>{saving ? '...' : 'Creer'}</button>
          </>}>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input className={`form-control ${formErrors.date ? 'field-error' : ''}`} type="date" min={today} value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} />
            {formErrors.date && <small className="form-error">{formErrors.date}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Type de tache *</label>
            <select className={`form-control ${formErrors.typeTache ? 'field-error' : ''}`} value={form.typeTache || ''} onChange={e => setForm({ ...form, typeTache: e.target.value })}>
              <option value="NETTOYAGE_STANDARD">Nettoyage standard</option>
              <option value="NETTOYAGE_PROFOND">Nettoyage profond</option>
              <option value="REPASSAGE">Repassage</option>
              <option value="DESINFECTION">Desinfection</option>
            </select>
            {formErrors.typeTache && <small className="form-error">{formErrors.typeTache}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Chambre *</label>
            <select className={`form-control ${formErrors.chambreId ? 'field-error' : ''}`} value={form.chambreId || ''} onChange={e => setForm({ ...form, chambreId: e.target.value })}>
              <option value="">-- Choisir --</option>
              {chambres.map(c => <option key={c.id} value={c.id}>Ch. {c.numero} (Et. {c.etage}) — {c.etat}</option>)}
            </select>
            {formErrors.chambreId && <small className="form-error">{formErrors.chambreId}</small>}
          </div>
        </Modal>
      )}

      {modal?.type === 'affectation' && (
        <Modal title="Nouvelle affectation" onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveAffectation} disabled={saving}>{saving ? '...' : 'Creer'}</button>
          </>}>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input className={`form-control ${formErrors.dateAffectation ? 'field-error' : ''}`} type="date" min={today} value={form.dateAffectation || ''} onChange={e => setForm({ ...form, dateAffectation: e.target.value })} />
            {formErrors.dateAffectation && <small className="form-error">{formErrors.dateAffectation}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Agent *</label>
            <select className={`form-control ${formErrors.agentId ? 'field-error' : ''}`} value={form.agentId || ''} onChange={e => setForm({ ...form, agentId: e.target.value })}>
              <option value="">-- Choisir un agent --</option>
              {agents.map(a => <option key={a.id} value={a.id}>{a.nom} ({a.email})</option>)}
            </select>
            {formErrors.agentId && <small className="form-error">{formErrors.agentId}</small>}
          </div>

          <div className="form-group">
            <label className="form-label">Tache *</label>
            <select className={`form-control ${formErrors.tacheId ? 'field-error' : ''}`} value={form.tacheId || ''} onChange={e => setForm({ ...form, tacheId: e.target.value })}>
              <option value="">-- Choisir --</option>
              {tachesAffectables.map(t => (
                <option key={t.id} value={t.id}>Ch. {t.chambreNumero} — {t.typeTache} ({t.statut})</option>
              ))}
            </select>
            {formErrors.tacheId && <small className="form-error">{formErrors.tacheId}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Commentaire</label>
            <input className="form-control" value={form.commentaire || ''} onChange={e => setForm({ ...form, commentaire: e.target.value })} placeholder="Optionnel..." />
          </div>
        </Modal>
      )}
    </>
  )
}
