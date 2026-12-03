import { NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import Button from '../ui/Button.jsx'

export default function Sidebar({ role, links }) {
  const { logout } = useAuth()
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Tool<span>Share</span></div>
      <div className="sidebar-role">{role}</div>
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} end={link.to === '/admin'}>{link.label}</NavLink>
      ))}
      <Button variant="secondary" onClick={logout}>Se déconnecter</Button>
    </aside>
  )
}
