import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import Table from '../../components/ui/Table.jsx'
import { useRecordHandover, useRecordReturn, useReservations } from '../../hooks/useReservations.js'
import { idOf, matchesSearch } from '../../utils/helpers.js'
import { statusLabels, statusTypes } from '../../utils/status.js'

const PAGE_SIZE = 10
const formatDate = (date) => date ? new Date(date).toLocaleString('fr-FR') : '—'

export default function ManagerReservations() {
  const reservations = useReservations()
  const handover = useRecordHandover()
  const recordReturn = useRecordReturn()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [returnStates, setReturnStates] = useState({})

  const filtered = useMemo(() => (reservations.data?.items ?? []).filter((reservation) =>
    (!status || reservation.statut === status) &&
    matchesSearch(`${reservation.materiel?.nom ?? ''} ${reservation.materiel?.reference ?? ''} ${reservation.utilisateur?.nom ?? ''}`, search)),
  [reservations.data, search, status])

  if (reservations.isLoading) return <Loader />
  if (reservations.isError) {
    const code = reservations.error.response?.status
    const message = reservations.error.response?.data?.message
    return <ErrorMessage message={`Impossible de charger les réservations${code ? ` (HTTP ${code})` : ''}${message ? ` : ${message}` : '.'}`} />
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const actionError = handover.error?.response?.data?.message || recordReturn.error?.response?.data?.message

  const columns = [
    { label: 'Matériel', render: (item) => item.materiel?.nom ?? '—' },
    { label: 'Client', render: (item) => item.utilisateur?.nom ?? '—' },
    { label: 'Début prévu', render: (item) => formatDate(item.dateDebut) },
    { label: 'Fin prévue', render: (item) => formatDate(item.dateFin) },
    { label: 'Statut', render: (item) => <Badge type={statusTypes[item.statut]}>{statusLabels[item.statut] ?? item.statut}</Badge> },
    { label: 'Action', render: (item) => {
      if (item.statut === 'CONFIRMEE') return (
        <Button disabled={handover.isPending} onClick={() => handover.mutate(idOf(item))}>
          {handover.isPending ? 'Enregistrement…' : 'Enregistrer la remise'}
        </Button>
      )
      if (item.statut === 'EN_COURS') return (
        <div className="form-actions">
          <select aria-label={`État du retour de ${item.materiel?.nom ?? 'matériel'}`}
            value={returnStates[idOf(item)] ?? 'BON'}
            onChange={(event) => setReturnStates({ ...returnStates, [idOf(item)]: event.target.value })}>
            <option value="BON">État : bon</option>
            <option value="ENDOMMAGE">État : endommagé</option>
          </select>
          <Button disabled={recordReturn.isPending} onClick={() => recordReturn.mutate({
            id: idOf(item), etatConstate: returnStates[idOf(item)] ?? 'BON',
          })}>{recordReturn.isPending ? 'Enregistrement…' : 'Enregistrer le retour'}</Button>
        </div>
      )
      return '—'
    } },
  ]

  return (
    <>
      <div className="page-header"><h1>Réservations du magasin</h1></div>
      {actionError && <ErrorMessage message={actionError} />}
      <div className="toolbar">
        <input aria-label="Rechercher une réservation" placeholder="Matériel ou client" value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        <select aria-label="Filtrer par statut" value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1) }}>
          <option value="">Tous les statuts</option>
          {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <Table columns={columns} rows={rows} empty="Aucune réservation ne correspond aux filtres." />
      <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
    </>
  )
}
