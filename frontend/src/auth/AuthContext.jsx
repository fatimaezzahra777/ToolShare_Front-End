import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client.js'
import { AuthContext } from './context.js'

function ApiForbiddenRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    const handleForbidden = () => navigate('/forbidden', { replace: true })
    window.addEventListener('auth:forbidden', handleForbidden)
    return () => window.removeEventListener('auth:forbidden', handleForbidden)
  }, [navigate])

  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => sessionStorage.getItem('toolshare_token'))
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem('toolshare_token')))

  const logout = useCallback(() => {
    sessionStorage.removeItem('toolshare_token')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      sessionStorage.removeItem('toolshare_token')
      setToken(null)
      setUser(null)
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    const token = sessionStorage.getItem('toolshare_token')
    if (!token) return

    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        sessionStorage.removeItem('toolshare_token')
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    sessionStorage.setItem('toolshare_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const value = useMemo(() => ({
    user,
    token,
    role: user?.role ?? null,
    loading,
    login,
    logout,
  }), [user, token, loading, login, logout])
  return (
    <AuthContext.Provider value={value}>
      <ApiForbiddenRedirect />
      {children}
    </AuthContext.Provider>
  )
}
