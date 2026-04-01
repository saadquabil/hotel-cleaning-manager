import { useState, useEffect } from 'react'
import { adminAPI, extractError, extractFieldErrors } from '../services/api'
import { EtatBadge, RoleBadge, TypeBadge, Modal, Spinner, EmptyState, Topbar } from '../components/UI'

export default function AdminView({ activeTab: tab, setTab }) {
  const [chambres, setChambres] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [filterC, setFilterC] = useState('')
  const [filterU, setFilterU] = useState('')

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [c, u] = await Promise.all([adminAPI.getChambres(), adminAPI.getUsers()])
      setChambres(c.data)
      setUsers(u.data)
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

  const openChambreModal = (chambre = null) => {
    setFormErrors({})
    if (chambre) {
      setModal({ type: 'chambre', id: chambre.id })
      setForm({ numero: chambre.numero, etage: chambre.etage, type: chambre.type, etat: chambre.etat })
      return
    }
    setModal({ type: 'chambre' })
    setForm({ etat: 'PROPRE', type: 'SIMPLE', etage: 1 })
  }

  const openUserModal = (user = null) => {
    setFormErrors({})
    if (user) {
      setModal({ type: 'user', id: user.id })
      setForm({ nom: user.nom, email: user.email, role: user.role, motDePasse: '' })
      return
    }
    setModal({ type: 'user' })
    setForm({ role: 'AGENT', motDePasse: '' })
  }

  const filteredC = chambres.filter(c =>
    c.numero.toLowerCase().includes(filterC.toLowerCase()) ||
    c.type.toLowerCase().includes(filterC.toLowerCase()) ||
    c.etat.toLowerCase().includes(filterC.toLowerCase())
  )

  const filteredU = users.filter(u =>
    u.nom.toLowerCase().includes(filterU.toLowerCase()) ||
    u.email.toLowerCase().includes(filterU.toLowerCase()) ||
    u.role.toLowerCase().includes(filterU.toLowerCase())
  )

  const stats = {
    total: chambres.length,
    propres: chambres.filter(c => c.etat === 'PROPRE').length,
    sales: chambres.filter(c => c.etat === 'SALE').length,
    enCours: chambres.filter(c => c.etat === 'EN_COURS').length,
  }

  const saveChambre = async () => {
    const errors = {}
    if (!form.numero?.trim()) errors.numero = 'Champ obligatoire'
    if (form.etage === null || form.etage === undefined || form.etage === '' || Number.isNaN(form.etage)) {
      errors.etage = 'Champ obligatoire'
    }
    if (!form.type) errors.type = 'Champ obligatoire'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setSaving(true)
    setFormErrors({})
    try {
      if (modal.id) await adminAPI.updateChambre(modal.id, form)
      else await adminAPI.createChambre(form)
      await loadAll()
      setModal(null)
      flash('✓ Chambre sauvegardee')
    } catch (e) {
      setFormErrors(extractFieldErrors(e))
      flash('✗ ' + extractError(e, 'Erreur'))
    } finally {
      setSaving(false)
    }
  }

  const deleteChambre = async (id) => {
    if (!confirm('Supprimer cette chambre ?')) return
    try {
      await adminAPI.deleteChambre(id)
      await loadAll()
      flash('✓ Chambre supprimee')
    } catch {
      flash('✗ Impossible de supprimer')
    }
  }

  const saveUser = async () => {
    const errors = {}
    if (!form.nom?.trim()) errors.nom = 'Champ obligatoire'
    if (!form.email?.trim()) errors.email = 'Champ obligatoire'
    if (!form.role) errors.role = 'Champ obligatoire'
    if (!modal.id && !form.motDePasse?.trim()) errors.motDePasse = 'Champ obligatoire'
    if (form.motDePasse && form.motDePasse.length > 0 && form.motDePasse.length < 4) {
      errors.motDePasse = 'Minimum 4 caracteres'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setSaving(true)
    setFormErrors({})
    try {
      if (modal.id) await adminAPI.updateUser(modal.id, form)
      else await adminAPI.createUser(form)
      await loadAll()
      setModal(null)
      flash('✓ Utilisateur sauvegarde')
    } catch (e) {
      setFormErrors(extractFieldErrors(e))
      flash('✗ ' + extractError(e, 'Erreur'))
    } finally {
      setSaving(false)
    }
  }

  const deleteUser = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return
    try {
      await adminAPI.deleteUser(id)
      await loadAll()
      flash('✓ Utilisateur supprime')
    } catch (e) {
      flash('✗ ' + extractError(e, 'Impossible de supprimer'))
    }
  }

  if (loading) {
    return <><Topbar title="Administration" /><div className="page-content"><Spinner /></div></>
  }

  return (
    <>
      <Topbar title="Administration" />
      <div className="page-content">
        {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        <div className="tabs">
          {[['dashboard', 'Tableau de bord'], ['chambres', 'Chambres'], ['utilisateurs', 'Utilisateurs']].map(([t, l]) => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        {tab === 'dashboard' && (
          <div className="fade-in">
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-icon gold">🛏</div>
                <div><div className="stat-value">{stats.total}</div><div className="stat-label">Chambres totales</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <div><div className="stat-value">{stats.propres}</div><div className="stat-label">Propres</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon red">✗</div>
                <div><div className="stat-value">{stats.sales}</div><div className="stat-label">Sales</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">⟳</div>
                <div><div className="stat-value">{stats.enCours}</div><div className="stat-label">En cours</div></div>
              </div>
            </div>
            <div className="stats-row" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
              <div className="stat-card">
                <div className="stat-icon gold">👥</div>
                <div><div className="stat-value">{users.length}</div><div className="stat-label">Utilisateurs</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">🧹</div>
                <div><div className="stat-value">{users.filter(u => u.role === 'AGENT').length}</div><div className="stat-label">Agents actifs</div></div>
              </div>
            </div>
          </div>
        )}

        {tab === 'chambres' && (
          <div className="fade-in">
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label-small">Recherche</label>
                <input className="filter-input" placeholder="Numero, type, etat..." value={filterC}
                  onChange={e => setFilterC(e.target.value)} />
              </div>
              <div className="filter-count">{filteredC.length} chambre(s)</div>
              <div style={{ marginLeft: 'auto' }}>
                <button className="btn btn-gold" onClick={() => openChambreModal()}>
                  + Nouvelle chambre
                </button>
              </div>
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>N°</th><th>Etage</th><th>Type</th><th>Etat</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filteredC.length === 0
                      ? <tr><td colSpan={5}><EmptyState icon="🛏" text="Aucune chambre trouvee" /></td></tr>
                      : filteredC.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.numero}</strong></td>
                          <td>Etage {c.etage}</td>
                          <td><TypeBadge type={c.type} /></td>
                          <td><EtatBadge etat={c.etat} /></td>
                          <td>
                            <button className="btn btn-outline btn-sm" style={{ marginRight: 6 }}
                              onClick={() => openChambreModal(c)}>
                              Modifier
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteChambre(c.id)}>Supprimer</button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'utilisateurs' && (
          <div className="fade-in">
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label-small">Recherche</label>
                <input className="filter-input" placeholder="Nom, email, role..." value={filterU}
                  onChange={e => setFilterU(e.target.value)} />
              </div>
              <div className="filter-count">{filteredU.length} utilisateur(s)</div>
              <div style={{ marginLeft: 'auto' }}>
                <button className="btn btn-gold" onClick={() => openUserModal()}>
                  + Nouvel utilisateur
                </button>
              </div>
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Nom</th><th>Email</th><th>Role</th><th>Cree le</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filteredU.length === 0
                      ? <tr><td colSpan={5}><EmptyState icon="👤" text="Aucun utilisateur trouve" /></td></tr>
                      : filteredU.map(u => (
                        <tr key={u.id}>
                          <td><strong>{u.nom}</strong></td>
                          <td style={{ color: 'var(--gris)', fontSize: '0.85rem' }}>{u.email}</td>
                          <td><RoleBadge role={u.role} /></td>
                          <td style={{ color: 'var(--gris)', fontSize: '0.82rem' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '—'}
                          </td>
                          <td>
                            <button className="btn btn-outline btn-sm" style={{ marginRight: 6 }}
                              onClick={() => openUserModal(u)}>
                              Modifier
                            </button>
                            {u.role === 'ADMIN'
                              ? <button className="btn btn-outline btn-sm" disabled>Protégé</button>
                              : <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>Supprimer</button>}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {modal?.type === 'chambre' && (
        <Modal title={modal.id ? 'Modifier la chambre' : 'Nouvelle chambre'} onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveChambre} disabled={saving}>{saving ? '...' : 'Enregistrer'}</button>
          </>}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Numero *</label>
              <input className={`form-control ${formErrors.numero ? 'field-error' : ''}`} value={form.numero || ''} onChange={e => setForm({ ...form, numero: e.target.value })} placeholder="Ex: 101" />
              {formErrors.numero && <small className="form-error">{formErrors.numero}</small>}
            </div>
            <div className="form-group">
              <label className="form-label">Etage *</label>
              <input className={`form-control ${formErrors.etage ? 'field-error' : ''}`} type="number" min={0} value={form.etage ?? ''} onChange={e => setForm({ ...form, etage: e.target.value === '' ? '' : +e.target.value })} />
              {formErrors.etage && <small className="form-error">{formErrors.etage}</small>}
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Type *</label>
              <select className={`form-control ${formErrors.type ? 'field-error' : ''}`} value={form.type || 'SIMPLE'} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="SIMPLE">Simple</option>
                <option value="DOUBLE">Double</option>
                <option value="SUITE">Suite</option>
                <option value="DELUXE">Deluxe</option>
              </select>
              {formErrors.type && <small className="form-error">{formErrors.type}</small>}
            </div>
            <div className="form-group">
              <label className="form-label">Etat</label>
              <select className="form-control" value={form.etat || 'PROPRE'} onChange={e => setForm({ ...form, etat: e.target.value })}>
                <option value="PROPRE">Propre</option>
                <option value="SALE">Sale</option>
                <option value="EN_COURS">En cours</option>
                <option value="HORS_SERVICE">Hors service</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === 'user' && (
        <Modal title={modal.id ? 'Modifier utilisateur' : 'Nouvel utilisateur'} onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveUser} disabled={saving}>{saving ? '...' : 'Enregistrer'}</button>
          </>}>
          <div className="form-group">
            <label className="form-label">Nom complet *</label>
            <input className={`form-control ${formErrors.nom ? 'field-error' : ''}`} value={form.nom || ''} onChange={e => setForm({ ...form, nom: e.target.value })} />
            {formErrors.nom && <small className="form-error">{formErrors.nom}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className={`form-control ${formErrors.email ? 'field-error' : ''}`} type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
            {formErrors.email && <small className="form-error">{formErrors.email}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe {modal.id ? '(laisser vide = inchange)' : '*'}</label>
            <input className={`form-control ${formErrors.motDePasse ? 'field-error' : ''}`} type="password" value={form.motDePasse || ''} onChange={e => setForm({ ...form, motDePasse: e.target.value })} />
            {formErrors.motDePasse && <small className="form-error">{formErrors.motDePasse}</small>}
          </div>
          <div className="form-group">
            <label className="form-label">Role *</label>
            <select className={`form-control ${formErrors.role ? 'field-error' : ''}`} value={form.role || 'AGENT'} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="ADMIN">Administrateur</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="AGENT">Agent</option>
            </select>
            {formErrors.role && <small className="form-error">{formErrors.role}</small>}
          </div>
        </Modal>
      )}
    </>
  )
}
