import { useMemo } from 'react'
import Card from '../../components/ui/Card.jsx'
import Loader from '../../components/ui/Loader.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import { useStores } from '../../hooks/useStores.js'
import { useUsers } from '../../hooks/useUsers.js'
import { useEquipment } from '../../hooks/useEquipment.js'
import { useReservationStatusCounts, useReservations } from '../../hooks/useReservations.js'

export default function AdminDashboard() {
  const stores = useStores()
  const users = useUsers()
  const equipment = useEquipment()
  const reservations = useReservations()
  const reservationStatusCounts = useReservationStatusCounts()
  const byStatus = useMemo(() => Object.fromEntries(
    ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'].map((statut, index) => [
      statut,
      reservationStatusCounts[index]?.data?.total ?? 0,
    ]),
  ), [reservationStatusCounts])

  const queries = [stores, users, equipment, reservations, ...reservationStatusCounts]
  if (queries.some((q) => q.isLoading)) return <Loader />
  const failed = queries.find((q) => q.isError)
  if (failed) return <ErrorMessage message="Impossible de charger les données." />

  const managerCount = users.data.filter((user) => user.role === 'GESTIONNAIRE').length
  const clientCount = users.data.filter((user) => user.role === 'UTILISATEUR').length
  const activeStoreCount = stores.data.filter((store) => store.actif).length

  return (
    <>
      <h1>Tableau de bord</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginTop: 20 }}>
        <Card><p>Magasins actifs / total</p><h2>{activeStoreCount} / {stores.data.length}</h2></Card>
        <Card><p>Matériels</p><h2>{equipment.data.total}</h2></Card>
        <Card><p>Utilisateurs / clients</p><h2>{users.data.length} / {clientCount}</h2></Card>
        <Card><p>Managers</p><h2>{managerCount}</h2></Card>
        <Card><p>Réservations</p><h2>{reservations.data.total}</h2></Card>
      </div>
      <h2 style={{ marginTop: 32 }}>Réservations par statut</h2>
      <ul>
        {Object.entries(byStatus).map(([statut, n]) => <li key={statut}>{statut} : {n}</li>)}
      </ul>
    </>
  )
}
