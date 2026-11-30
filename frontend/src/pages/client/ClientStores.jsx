import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useStores } from '../../hooks/useStores.js'
import { idOf } from '../../utils/helpers.js'

export default function ClientStores() {
  const { data: stores, isLoading, isError } = useStores()
  if (isLoading) return <Loader />
  if (isError) return <ErrorMessage message="Impossible de charger les magasins." />

  return (
    <>
      <div className="page-header"><h1>Magasins</h1></div>
      {stores.length === 0 ? <Card>Aucun magasin pour le moment.</Card> : (
        <div className="card-grid">
          {stores.map((s) => (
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
    </>
  )
}
