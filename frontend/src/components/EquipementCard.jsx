import { Link } from 'react-router-dom'
import Badge from './ui/Badge.jsx'
import Card from './ui/Card.jsx'
import { idOf, isAvailable } from '../utils/helpers.js'

export default function EquipmentCard({ equipment }) {
  const available = isAvailable(equipment)
  return (
    <Card>
      <h3>{equipment.nom}</h3>
      <p className="muted">{equipment.magasin?.nom ?? ''}</p>
      <div className="card-footer">
        <Badge type={available ? 'success' : 'danger'}>{available ? 'Disponible' : 'Indisponible'}</Badge>
        <Link to={`/client/equipment/${idOf(equipment)}`}>Voir le détail</Link>
      </div>
    </Card>
  )
}