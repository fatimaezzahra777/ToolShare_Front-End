import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

const homeByRole = {
  ADMIN: '/admin',
  GESTIONNAIRE: '/manager',
  UTILISATEUR: '/client',
}

export default function RoleRedirect() {
  const { user } = useAuth()
  return <Navigate to={homeByRole[user?.role] || '/login'} replace />
}