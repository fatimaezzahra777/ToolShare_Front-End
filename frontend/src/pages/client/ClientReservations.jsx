import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import Table from '../../components/ui/Table.jsx'
import { useCancelReservation, useMyReservations } from '../../hooks/useReservations.js'
import { idOf, matchesSearch } from '../../utils/helpers.js'
import { statusLabels, statusTypes } from '../../utils/status.js'

const PAGE_SIZE = 10
const dateLabel = (value) => value ? new Date(value).toLocaleString('fr-FR') : '—'

export default function ClientReservations() {
  const reservations = useMyReservations()
  const cancel = useCancelReservation()
  const [cancelError, setCancelError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return (reservations.data?.items ?? []).filter((reservation) =>
      (!status || reservation.statut === status) &&
      matchesSearch(`${reservation.materiel?.nom ?? ''} ${reservation.materiel?.reference ?? ''} ${reservation.magasin?.nom ?? ''}`, search))
  }, [reservations.data, search, status])

  if (reservations.isLoading) return <Loader />
  if (reservations.isError) {
    const status = reservations.error.response?.status
    return <ErrorMessage message={`Impossible de charger tes réservations${status ? ` (HTTP ${status})` : ''}.`} />
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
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
      <div className="toolbar">
        <input placeholder="Rechercher matériel ou magasin" aria-label="Recherche de réservation"
          value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        <select aria-label="Filtrer par statut" value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1) }}>
          <option value="">Tous les statuts</option>
          {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <Table columns={columns} rows={rows} empty={filtered.length ? 'Aucune réservation sur cette page.' : 'Aucune réservation ne correspond à la recherche.'} />
      <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
    </>
  )
}
