import DashboardLayout from './DashboardLayout.jsx'

const links = [
  { to: '/client/stores', label: 'Magasins' },
  { to: '/client/equipment', label: 'Matériel' },
  { to: '/client/reservations', label: 'Mes réservations' },
]

export default function ClientLayout() {
  return <DashboardLayout role="Client" links={links} />
}
