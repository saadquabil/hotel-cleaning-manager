import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

export default function AuthPage() {
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [loginForm, setLoginForm] = useState({ email: '', motDePasse: '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data } = await authAPI.login(loginForm)
      login({ id: data.id, nom: data.nom, email: data.email, role: data.role }, data.token)
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-name">Grand Hôtel</div>
          <div className="auth-decorative" />
          <div className="auth-brand-tagline">Système de gestion du nettoyage</div>

          <div className="auth-features" style={{ marginTop: '48px' }}>
            {[
              'Gestion complète des chambres',
              'Planification des tâches en temps réel',
              'Suivi des agents de nettoyage',
              'Rapports et statistiques détaillés',
              'Interface multi-rôles sécurisée',
            ].map((f, i) => (
              <div className="auth-feature" key={i}>
                <div className="auth-feature-dot" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-form-wrap fade-in">
          <h2 className="auth-form-title">Connexion</h2>
          <p className="auth-form-sub">Bienvenue. Veuillez vous identifier.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Adresse email</label>
              <input className="form-control" type="email" placeholder="exemple@hotel.com"
                value={loginForm.email}
                onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                required autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input className="form-control" type="password" placeholder="••••••••"
                value={loginForm.motDePasse}
                onChange={e => setLoginForm({ ...loginForm, motDePasse: e.target.value })}
                required />
            </div>
            <button type="submit" className="btn btn-dark btn-lg" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
              {loading ? '⏳ Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

