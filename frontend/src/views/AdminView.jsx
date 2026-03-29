import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import { EtatBadge, RoleBadge, TypeBadge, Modal, Spinner, EmptyState, Topbar } from '../components/UI'

export default function AdminView({ activeTab: tab, setTab }) {
  const [chambres, setChambres] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [filterC, setFilterC] = useState('')
  const [filterU, setFilterU] = useState('')

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [c, u] = await Promise.all([adminAPI.getChambres(), adminAPI.getUsers()])
      setChambres(c.data); setUsers(u.data)
    } catch (e) {
      flash('✗ ' + (e.response?.data?.message || 'Erreur de chargement des données'))
    } finally { setLoading(false) }
  }

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000) }

  // Chambres filtrees
  const filteredC = chambres.filter(c =>
    c.numero.toLowerCase().includes(filterC.toLowerCase()) ||
    c.type.toLowerCase().includes(filterC.toLowerCase()) ||
    c.etat.toLowerCase().includes(filterC.toLowerCase())
  )

  // Users filtres
  const filteredU = users.filter(u =>
    u.nom.toLowerCase().includes(filterU.toLowerCase()) ||
    u.email.toLowerCase().includes(filterU.toLowerCase()) ||
    u.role.toLowerCase().includes(filterU.toLowerCase())
  )

  // Stats
  const stats = {
    total: chambres.length,
    propres: chambres.filter(c => c.etat === 'PROPRE').length,
    sales: chambres.filter(c => c.etat === 'SALE').length,
    enCours: chambres.filter(c => c.etat === 'EN_COURS').length,
  }

  const saveChambre = async () => {
    setSaving(true)
    try {
      if (modal.id) await adminAPI.updateChambre(modal.id, form)
      else await adminAPI.createChambre(form)
      await loadAll(); setModal(null); flash('✓ Chambre sauvegardée')
    } catch (e) { flash('✗ ' + (e.response?.data?.message || 'Erreur')) }
    finally { setSaving(false) }
  }

  const deleteChambre = async (id) => {
    if (!confirm('Supprimer cette chambre ?')) return
    try { await adminAPI.deleteChambre(id); await loadAll(); flash('✓ Chambre supprimée') }
    catch (e) { flash('✗ Impossible de supprimer') }
  }

  const saveUser = async () => {
    setSaving(true)
    try {
      if (modal.id) await adminAPI.updateUser(modal.id, form)
      else await adminAPI.createUser(form)
      await loadAll(); setModal(null); flash('✓ Utilisateur sauvegardé')
    } catch (e) { flash('✗ ' + (e.response?.data?.message || 'Erreur')) }
    finally { setSaving(false) }
  }

  const deleteUser = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return
    try { await adminAPI.deleteUser(id); await loadAll(); flash('✓ Utilisateur supprimé') }
    catch (e) { flash('✗ Impossible de supprimer') }
  }

  if (loading) return <><Topbar title="Administration" /><div className="page-content"><Spinner /></div></>

  return (
    <>
      <Topbar title="Administration" />
      <div className="page-content">
        {msg && <div className={`alert ${msg.startsWith('✓') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {/* Tabs */}
        <div className="tabs">
          {[['dashboard', '▦ Tableau de bord'], ['chambres', '🛏 Chambres'], ['utilisateurs', '👤 Utilisateurs']].map(([t, l]) => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        {/* Dashboard */}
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

        {/* Chambres */}
        {tab === 'chambres' && (
          <div className="fade-in">
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label-small">Recherche</label>
                <input className="filter-input" placeholder="Numéro, type, état..." value={filterC}
                  onChange={e => setFilterC(e.target.value)} />
              </div>
              <div className="filter-count">{filteredC.length} chambre(s)</div>
              <div style={{ marginLeft: 'auto' }}>
                <button className="btn btn-gold" onClick={() => { setModal({ type: 'chambre' }); setForm({ etat: 'PROPRE', type: 'SIMPLE', etage: 1 }) }}>
                  + Nouvelle chambre
                </button>
              </div>
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>N°</th><th>Étage</th><th>Type</th><th>État</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filteredC.length === 0
                      ? <tr><td colSpan={5}><EmptyState icon="🛏" text="Aucune chambre trouvée" /></td></tr>
                      : filteredC.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.numero}</strong></td>
                          <td>Étage {c.etage}</td>
                          <td><TypeBadge type={c.type} /></td>
                          <td><EtatBadge etat={c.etat} /></td>
                          <td>
                            <button className="btn btn-outline btn-sm" style={{ marginRight: 6 }}
                              onClick={() => { setModal({ type: 'chambre', id: c.id }); setForm({ numero: c.numero, etage: c.etage, type: c.type, etat: c.etat }) }}>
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

        {/* Utilisateurs */}
        {tab === 'utilisateurs' && (
          <div className="fade-in">
            <div className="filter-bar">
              <div className="filter-item">
                <label className="filter-label-small">Recherche</label>
                <input className="filter-input" placeholder="Nom, email, rôle..." value={filterU}
                  onChange={e => setFilterU(e.target.value)} />
              </div>
              <div className="filter-count">{filteredU.length} utilisateur(s)</div>
              <div style={{ marginLeft: 'auto' }}>
                <button className="btn btn-gold" onClick={() => { setModal({ type: 'user' }); setForm({ role: 'AGENT' }) }}>
                  + Nouvel utilisateur
                </button>
              </div>
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Nom</th><th>Email</th><th>Rôle</th><th>Créé le</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filteredU.length === 0
                      ? <tr><td colSpan={5}><EmptyState icon="👤" text="Aucun utilisateur trouvé" /></td></tr>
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
                              onClick={() => { setModal({ type: 'user', id: u.id }); setForm({ nom: u.nom, email: u.email, role: u.role }) }}>
                              Modifier
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>Supprimer</button>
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

      {/* Modal Chambre */}
      {modal?.type === 'chambre' && (
        <Modal title={modal.id ? 'Modifier la chambre' : 'Nouvelle chambre'} onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveChambre} disabled={saving}>{saving ? '...' : 'Enregistrer'}</button>
          </>}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Numéro *</label>
              <input className="form-control" value={form.numero || ''} onChange={e => setForm({ ...form, numero: e.target.value })} placeholder="Ex: 101" />
            </div>
            <div className="form-group">
              <label className="form-label">Étage *</label>
              <input className="form-control" type="number" min={0} value={form.etage || ''} onChange={e => setForm({ ...form, etage: +e.target.value })} />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Type *</label>
              <select className="form-control" value={form.type || 'SIMPLE'} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="SIMPLE">Simple</option>
                <option value="DOUBLE">Double</option>
                <option value="SUITE">Suite</option>
                <option value="DELUXE">Deluxe</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">État</label>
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

      {/* Modal User */}
      {modal?.type === 'user' && (
        <Modal title={modal.id ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'} onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-gold" onClick={saveUser} disabled={saving}>{saving ? '...' : 'Enregistrer'}</button>
          </>}>
          <div className="form-group">
            <label className="form-label">Nom complet *</label>
            <input className="form-control" value={form.nom || ''} onChange={e => setForm({ ...form, nom: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-control" type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe {modal.id ? '(laisser vide = inchangé)' : '*'}</label>
            <input className="form-control" type="password" value={form.motDePasse || ''} onChange={e => setForm({ ...form, motDePasse: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Rôle *</label>
            <select className="form-control" value={form.role || 'AGENT'} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="ADMIN">Administrateur</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="AGENT">Agent</option>
            </select>
          </div>
        </Modal>
      )}
    </>
  )
}
