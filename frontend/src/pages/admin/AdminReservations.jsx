import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Table from '../../components/ui/Table.jsx'
import { useReservations } from '../../hooks/useReservations.js'
import { matchesSearch } from '../../utils/helpers.js'
import { statusLabels, statusTypes } from '../../utils/status.js'


const columns = [
  { label: 'Matériel', render: (r) => r.materiel?.nom ?? '—' },
  { label: 'Client', render: (r) => r.utilisateur?.nom ?? '—' },
  { label: 'Magasin', render: (r) => r.magasin?.nom ?? '—' },
  { label: 'Début', render: (r) => (r.dateDebut ? new Date(r.dateDebut).toLocaleString('fr-FR') : '—') },
  { label: 'Fin prévue', render: (r) => (r.dateFin ? new Date(r.dateFin).toLocaleString('fr-FR') : '—') },
  { label: 'Statut', render: (r) => <Badge type={statusTypes[r.statut]}>{statusLabels[r.statut] ?? r.statut}</Badge> },
]

export default function AdminReservations() {
  const { data, isLoading, isError } = useReservations()
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')

  const rows = useMemo(() => {
    return (data?.items ?? []).filter((r) =>
      (!status || r.statut === status) &&
      matchesSearch(`${r.materiel?.nom ?? ''} ${r.materiel?.reference ?? ''} ${r.utilisateur?.nom ?? ''} ${r.utilisateur?.email ?? ''} ${r.magasin?.nom ?? ''}`, search))
  }, [data, status, search])

  if (isLoading) return <Loader />
  if (isError) return <ErrorMessage message="Impossible de charger les réservations." />

  return (
    <>
      <div className="page-header"><h1>Réservations</h1></div>
      <div className="form-grid">
        <input placeholder="Rechercher (matériel, client)" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Recherche" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
          <option value="">Tous les statuts</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <Table columns={columns} rows={rows} empty="Aucune réservation." />
    </>
  )
}
