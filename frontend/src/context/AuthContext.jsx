import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hm_user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('hm_token') || null)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete axios.defaults.headers.common['Authorization']
    }
  }, [token])

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) {
          setUser(null); setToken(null)
          localStorage.removeItem('hm_user'); localStorage.removeItem('hm_token')
          delete axios.defaults.headers.common['Authorization']
        }
        return Promise.reject(err)
      }
    )
    return () => axios.interceptors.response.eject(interceptor)
  }, [])

  const login = (userData, jwt) => {
    setUser(userData)
    setToken(jwt)
    localStorage.setItem('hm_user', JSON.stringify(userData))
    localStorage.setItem('hm_token', jwt)
    axios.defaults.headers.common['Authorization'] = `Bearer ${jwt}`
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('hm_user')
    localStorage.removeItem('hm_token')
    delete axios.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
