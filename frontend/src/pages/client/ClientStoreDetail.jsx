// ClientStoreDetail.jsx
import { Link, useParams } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import EquipmentCard from '../../components/EquipementCard.jsx'
import { useEquipment } from '../../hooks/useEquipment.js'
import { useStores } from '../../hooks/useStores.js'
import { idOf, storeIdOf } from '../../utils/helpers.js'

export default function ClientStoreDetail() {
  const { id } = useParams()
  const stores = useStores()
  const equipment = useEquipment()

  if (stores.isLoading || equipment.isLoading) return <Loader />
  if (stores.isError || equipment.isError) return <ErrorMessage message="Impossible de charger les données." />

  const store = stores.data.find((s) => String(idOf(s)) === id)
  if (!store) return <ErrorMessage message="Magasin introuvable." />
  const items = equipment.data.items.filter((e) => String(storeIdOf(e)) === id)

  return (
    <>
      <Link className="back-link" to="/client/stores">← Retour aux magasins</Link>
      <div className="page-header"><h1>{store.nom}</h1></div>
      <p className="muted">{store.localisation || '—'}</p>
      <h2 style={{ margin: '24px 0 16px' }}>Matériel du magasin</h2>
      {items.length === 0 ? <Card>Aucun matériel dans ce magasin.</Card> : (
        <div className="card-grid">
          {items.map((e) => <EquipmentCard key={idOf(e)} equipment={e} />)}
        </div>
      )}
    </>
  )
}
