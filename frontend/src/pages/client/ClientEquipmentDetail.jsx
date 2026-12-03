import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'
import Loader from '../../components/ui/Loader.jsx'
import { useCreateReservation } from '../../hooks/useReservations.js'
import { useEquipment } from '../../hooks/useEquipment.js'
import { idOf, isAvailable, storeIdOf } from '../../utils/helpers.js'

export default function ClientEquipmentDetail() {
  const { id } = useParams()
  const equipment = useEquipment()
  const createReservation = useCreateReservation()
  const [dateDebut, setDateDebut] = useState('')
  const [dureeHeures, setDureeHeures] = useState('1')
  const [formErrors, setFormErrors] = useState({})

  if (equipment.isLoading) return <Loader />
  if (equipment.isError) return <ErrorMessage message="Impossible de charger le matériel." />

  const item = equipment.data.items.find((entry) => String(idOf(entry)) === id)
  if (!item) return <ErrorMessage message="Matériel introuvable." />

  const available = isAvailable(item)

  function submitReservation(event) {
    event.preventDefault()
    const nextErrors = {}
    const start = new Date(dateDebut)
    const duration = Number(dureeHeures)
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000)
    if (!dateDebut || Number.isNaN(start.getTime())) {
      nextErrors.dateDebut = 'Choisis une date et une heure de début valides.'
    } else if (start.getTime() <= Date.now()) {
      nextErrors.dateDebut = 'La réservation doit commencer dans le futur.'
    }
    if (!dureeHeures || !Number.isFinite(duration) || duration <= 0) {
      nextErrors.dureeHeures = 'La durée doit être un nombre strictement supérieur à 0 heure.'
    } else if (!Number.isInteger(duration * 2)) {
      nextErrors.dureeHeures = 'Saisis la durée par pas de 0,5 heure.'
    } else if (Number.isNaN(end.getTime())) {
      nextErrors.dureeHeures = 'La durée saisie est trop longue.'
    }
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    createReservation.mutate({
      magasin: storeIdOf(item),
      materiel: idOf(item),
      dateDebut: start.toISOString(),
      dureeHeures: duration,
    }, { onSuccess: () => { setDateDebut(''); setFormErrors({}) } })
  }

  const reservationError = createReservation.error?.response?.data
  const reservationErrorText = reservationError
    ? [reservationError.message, ...(reservationError.details ?? [])].filter(Boolean).join(' — ')
    : ''

  return (
    <>
      <Link className="back-link" to="/client/equipment">← Retour au matériel</Link>
      <div className="page-header"><h1>{item.nom}</h1></div>
      <Card>
        <p className="muted">Magasin : {item.magasin?.nom ?? '—'}</p>
        {item.description && <p>{item.description}</p>}
        <Badge type={available ? 'success' : 'danger'}>
          {available ? 'Disponible' : 'Indisponible'}
        </Badge>
      </Card>
      {available && (
        <Card>
          <h2>Réserver ce matériel</h2>
          {createReservation.isSuccess && <p role="status">Réservation créée avec succès.</p>}
          {reservationErrorText && <ErrorMessage message={reservationErrorText} />}
          <form onSubmit={submitReservation} noValidate>
            <div className="form-grid">
              <Input label="Date et heure de début" name="dateDebut" type="datetime-local" required value={dateDebut}
                error={formErrors.dateDebut}
                onChange={(event) => { setDateDebut(event.target.value); setFormErrors({ ...formErrors, dateDebut: '' }) }} />
              <Input label="Durée (heures)" name="dureeHeures" type="number" min="0.5" step="0.5" required
                value={dureeHeures} error={formErrors.dureeHeures}
                onChange={(event) => { setDureeHeures(event.target.value); setFormErrors({ ...formErrors, dureeHeures: '' }) }} />
            </div>
            <div className="form-actions">
              <Button type="submit" disabled={createReservation.isPending || !dateDebut}>
                {createReservation.isPending ? 'Réservation…' : 'Confirmer la réservation'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </>
  )
}
