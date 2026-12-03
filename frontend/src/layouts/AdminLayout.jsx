import DashboardLayout from './DashboardLayout.jsx'

const links = [
  { to: '/admin', label: 'Tableau de bord' },
  { to: '/admin/stores', label: 'Magasins' },
  { to: '/admin/users', label: 'Utilisateurs' },
  { to: '/admin/reservations', label: 'Réservations' },
]

export default function AdminLayout() {
  return <DashboardLayout role="Administrateur" links={links} />
}
