import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import Table from '../../components/ui/Table.jsx'
import { useAllEquipment, useCreateEquipment, useDeleteEquipment, useSetEquipmentAvailable, useUpdateEquipment } from '../../hooks/useEquipment.js'
import { idOf, isAvailable, matchesSearch } from '../../utils/helpers.js'
import ManagerEquipmentForm from './ManagerEquipmentForm.jsx'

const PAGE_SIZE = 10

export default function ManagerEquipment() {
  const equipment = useAllEquipment()
  const create = useCreateEquipment()
  const update = useUpdateEquipment()
  const deactivate = useDeleteEquipment()
  const setAvailable = useSetEquipmentAvailable()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [formTarget, setFormTarget] = useState(null)

  const filtered = useMemo(() => (equipment.data?.items ?? []).filter((item) =>
    matchesSearch(`${item.nom ?? ''} ${item.reference ?? ''} ${item.description ?? ''}`, search) &&
    (!filter || (
      filter === 'actif' ? item.actif !== false
        : filter === 'desactive' ? item.actif === false
          : filter === 'disponible' ? item.actif !== false && isAvailable(item)
            : item.actif !== false && !isAvailable(item)
    ))),
  [equipment.data, search, filter])

  if (equipment.isLoading) return <Loader />
  if (equipment.isError) {
    const status = equipment.error.response?.status
    const message = equipment.error.response?.data?.message
    return <ErrorMessage message={`Impossible de charger le matériel${status ? ` (HTTP ${status})` : ''}${message ? ` : ${message}` : '.'}`} />
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const mutationError = [create, update, deactivate, setAvailable].find((mutation) => mutation.isError)
  const mutationErrorText = mutationError?.error?.response?.data?.message || 'Modification du matériel impossible.'

  function handleSubmit(values) {
    const mutation = formTarget ? update : create
    const payload = formTarget ? { id: idOf(formTarget), ...values } : values
    mutation.mutate(payload, { onSuccess: () => setFormTarget(null) })
  }

  function openForm(target) {
    create.reset()
    update.reset()
    setFormTarget(target ?? false)
  }

  const columns = [
    { label: 'Référence', render: (item) => item.reference },
    { label: 'Nom', render: (item) => item.nom },
    { label: 'Disponibilité', render: (item) => <Badge type={item.actif === false ? 'danger' : isAvailable(item) ? 'success' : 'warning'}>
      {item.actif === false ? 'Désactivé' : isAvailable(item) ? 'Disponible' : 'Indisponible'}
    </Badge> },
    { label: 'Actions', render: (item) => item.actif === false ? '—' : (
      <div className="form-actions">
        <Button variant="secondary" onClick={() => openForm(item)}>Modifier</Button>
        <Button variant="secondary" disabled={setAvailable.isPending} onClick={() => setAvailable.mutate({
          id: idOf(item), available: !isAvailable(item),
        })}>{isAvailable(item) ? 'Déclarer indisponible' : 'Remettre en service'}</Button>
        <Button variant="secondary" disabled={deactivate.isPending} onClick={() => {
          if (window.confirm(`Désactiver le matériel « ${item.nom} » ?`)) deactivate.mutate(idOf(item))
        }}>Désactiver</Button>
      </div>
    ) },
  ]

  return (
    <>
      <div className="page-header">
        <h1>Matériel du magasin</h1>
        <Button onClick={() => openForm(null)}>Nouveau matériel</Button>
      </div>
      {formTarget !== null && (
        <ManagerEquipmentForm
          key={formTarget ? idOf(formTarget) : 'new'}
          equipment={formTarget || null}
          onSubmit={handleSubmit}
          onCancel={() => setFormTarget(null)}
          submitting={formTarget ? update.isPending : create.isPending}
          apiError={formTarget ? update.error?.response?.data?.message : create.error?.response?.data?.message}
        />
      )}
      {mutationError && <ErrorMessage message={mutationErrorText} />}
      <div className="toolbar">
        <input aria-label="Rechercher du matériel" placeholder="Nom, référence ou description"
          value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        <select aria-label="Filtrer le matériel" value={filter}
          onChange={(event) => { setFilter(event.target.value); setPage(1) }}>
          <option value="">Tous les états</option>
          <option value="actif">Matériel actif</option>
          <option value="disponible">Disponible</option>
          <option value="indisponible">Indisponible</option>
          <option value="desactive">Désactivé</option>
        </select>
      </div>
      <Table columns={columns} rows={rows} empty="Aucun matériel ne correspond à la recherche." />
      <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
    </>
  )
}
