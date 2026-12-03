import { useMemo, useState } from 'react'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import EquipmentCard from '../../components/EquipementCard.jsx'
import { useEquipment } from '../../hooks/useEquipment.js'
import { useStores } from '../../hooks/useStores.js'
import { idOf, isAvailable, matchesSearch, storeIdOf } from '../../utils/helpers.js'

const PAGE_SIZE = 9

export default function ClientEquipment() {
  const equipment = useEquipment()
  const stores = useStores()
  const [search, setSearch] = useState('')
  const [storeFilter, setStoreFilter] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return (equipment.data?.items ?? []).filter((e) =>
      matchesSearch(`${e.nom ?? ''} ${e.reference ?? ''} ${e.description ?? ''} ${e.magasin?.nom ?? ''}`, search) &&
      (!storeFilter || String(storeIdOf(e)) === storeFilter) &&
      (!onlyAvailable || isAvailable(e)))
  }, [equipment.data, search, storeFilter, onlyAvailable])

  if (equipment.isLoading || stores.isLoading) return <Loader />
  if (equipment.isError || stores.isError) return <ErrorMessage message="Impossible de charger le catalogue." />

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)


  const onFilter = (setter) => (value) => { setter(value); setPage(1) }

  return (
    <>
      <div className="page-header"><h1>Matériel</h1></div>
      <div className="toolbar">
        <input placeholder="Rechercher un équipement" aria-label="Recherche" value={search}
          onChange={(e) => onFilter(setSearch)(e.target.value)} />
        <select aria-label="Magasin" value={storeFilter}
          onChange={(e) => onFilter(setStoreFilter)(e.target.value)}>
          <option value="">Tous les magasins</option>
          {stores.data.map((s) => <option key={idOf(s)} value={idOf(s)}>{s.nom}</option>)}
        </select>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={onlyAvailable}
            onChange={(e) => onFilter(setOnlyAvailable)(e.target.checked)} />
          Disponibles uniquement
        </label>
      </div>
      {visible.length === 0 ? <Card>Aucun équipement ne correspond à la recherche.</Card> : (
        <div className="card-grid">
          {visible.map((e) => <EquipmentCard key={idOf(e)} equipment={e} />)}
        </div>
      )}
      <Pagination page={current} pageCount={pageCount} onChange={setPage} />
    </>
  )
}
