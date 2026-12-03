import DashboardLayout from './DashboardLayout.jsx'

const links = [
  { to: '/manager/equipment', label: 'Matériel du magasin' },
  { to: '/manager/reservations', label: 'Réservations' },
]

export default function ManagerLayout() {
  return <DashboardLayout role="Gestionnaire" links={links} />
}
