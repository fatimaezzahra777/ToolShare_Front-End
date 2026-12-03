import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import { useStores } from '../../hooks/useStores.js'
import { idOf, matchesSearch } from '../../utils/helpers.js'

const PAGE_SIZE = 9

export default function ClientStores() {
  const { data: stores, isLoading, isError } = useStores()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const filteredStores = useMemo(() => (stores ?? []).filter((store) =>
    matchesSearch(`${store.nom ?? ''} ${store.localisation ?? ''}`, search)), [stores, search])

  if (isLoading) return <Loader />
  if (isError) return <ErrorMessage message="Impossible de charger les magasins." />

  const pageCount = Math.max(1, Math.ceil(filteredStores.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visibleStores = filteredStores.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <>
      <div className="page-header"><h1>Magasins</h1></div>
      <div className="toolbar">
        <input placeholder="Rechercher un magasin ou une localisation" aria-label="Recherche de magasin"
          value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
      </div>
      {filteredStores.length === 0 ? <Card>{stores.length === 0 ? 'Aucun magasin pour le moment.' : 'Aucun magasin ne correspond à la recherche.'}</Card> : (
        <div className="card-grid">
          {visibleStores.map((s) => (
            <Card key={idOf(s)}>
              <h3>{s.nom}</h3>
              <p className="muted">{s.localisation || '—'}</p>
              <div className="card-footer">
                <Link to={`/client/stores/${idOf(s)}`}>Voir le matériel</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
    </>
  )
}
