import axios from 'axios'

const BASE = '/api'

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  login:    (data) => axios.post(`${BASE}/auth/login`, data),
}

// ── Admin ─────────────────────────────────────────────────────
export const adminAPI = {
  getChambres:    ()       => axios.get(`${BASE}/admin/chambres`),
  createChambre:  (data)   => axios.post(`${BASE}/admin/chambres`, data),
  updateChambre:  (id, d)  => axios.put(`${BASE}/admin/chambres/${id}`, d),
  deleteChambre:  (id)     => axios.delete(`${BASE}/admin/chambres/${id}`),

  getUsers:    ()       => axios.get(`${BASE}/admin/utilisateurs`),
  createUser:  (data)   => axios.post(`${BASE}/admin/utilisateurs`, data),
  updateUser:  (id, d)  => axios.put(`${BASE}/admin/utilisateurs/${id}`, d),
  deleteUser:  (id)     => axios.delete(`${BASE}/admin/utilisateurs/${id}`),
}

// ── Supervisor ────────────────────────────────────────────────
export const supervisorAPI = {
  getTaches:          ()     => axios.get(`${BASE}/supervisor/taches`),
  createTache:        (data) => axios.post(`${BASE}/supervisor/taches`, data),
  getAffectations:    ()     => axios.get(`${BASE}/supervisor/affectations`),
  createAffectation:  (data) => axios.post(`${BASE}/supervisor/affectations`, data),
  getChambres:        ()     => axios.get(`${BASE}/supervisor/chambres`),
  getAgents:          ()     => axios.get(`${BASE}/supervisor/agents`),
}

// ── Agent ─────────────────────────────────────────────────────
export const agentAPI = {
  getPlanning:    ()          => axios.get(`${BASE}/agent/planning`),
  updateStatut:   (id, stat)  => axios.patch(`${BASE}/agent/taches/${id}/statut`, { statut: stat }),
}

export const extractError = (err, fallback = 'Une erreur est survenue') => {
  return err?.response?.data?.message || fallback
}

export const extractFieldErrors = (err) => {
  return err?.response?.data?.errors || {}
}
