import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Table from '../../components/ui/Table.jsx'
import { useCancelReservation, useMyReservations } from '../../hooks/useReservations.js'
import { idOf } from '../../utils/helpers.js'
import { statusLabels, statusTypes } from '../../utils/status.js'

const dateLabel = (value) => value ? new Date(value).toLocaleString('fr-FR') : '—'

export default function ClientReservations() {
  const reservations = useMyReservations()
  const cancel = useCancelReservation()
  const [cancelError, setCancelError] = useState('')

  if (reservations.isLoading) return <Loader />
  if (reservations.isError) {
    const status = reservations.error.response?.status
    return <ErrorMessage message={`Impossible de charger tes réservations${status ? ` (HTTP ${status})` : ''}.`} />
  }

  const rows = reservations.data.items
  const columns = [
    { label: 'Matériel', render: (r) => r.materiel?.nom ?? '—' },
    { label: 'Magasin', render: (r) => r.magasin?.nom ?? '—' },
    { label: 'Début', render: (r) => dateLabel(r.dateDebut) },
    { label: 'Fin', render: (r) => dateLabel(r.dateFin) },
    { label: 'Statut', render: (r) => <Badge type={statusTypes[r.statut]}>{statusLabels[r.statut] ?? r.statut}</Badge> },
    {
      label: 'Action',
      render: (r) => r.statut === 'CONFIRMEE' && new Date(r.dateDebut) > new Date()
        ? <Button variant="secondary" disabled={cancel.isPending} onClick={() => {
          if (!window.confirm('Annuler cette réservation ?')) return
          setCancelError('')
          cancel.mutate(idOf(r), {
            onError: (error) => setCancelError(error.response?.data?.message || 'Annulation impossible.'),
          })
        }}>Annuler</Button>
        : '—',
    },
  ]

  return (
    <>
      <div className="page-header"><h1>Mes réservations</h1></div>
      {cancelError && <ErrorMessage message={cancelError} />}
      <Table columns={columns} rows={rows} empty="Tu n’as pas encore de réservation." />
    </>
  )
}
