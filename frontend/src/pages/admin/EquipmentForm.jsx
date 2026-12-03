import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'
import { useCreateEquipment } from '../../hooks/useEquipment.js'
import { idOf } from '../../utils/helpers.js'

export default function EquipmentForm({ store, onCancel }) {
  const create = useCreateEquipment()
  const [values, setValues] = useState({ reference: '', nom: '', description: '' })
  const [errors, setErrors] = useState({})
  const storeId = idOf(store)
  const apiError = create.error?.response?.data?.message

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.reference.trim()) nextErrors.reference = 'La référence est obligatoire.'
    if (values.reference.trim().length > 50) nextErrors.reference = 'La référence ne doit pas dépasser 50 caractères.'
    if (!values.nom.trim()) nextErrors.nom = 'Le nom est obligatoire.'
    if (values.nom.trim().length > 100) nextErrors.nom = 'Le nom ne doit pas dépasser 100 caractères.'
    if (values.description.trim().length > 500) nextErrors.description = 'La description ne doit pas dépasser 500 caractères.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    create.mutate({ ...values, magasin: storeId }, {
      onSuccess: () => setValues({ reference: '', nom: '', description: '' }),
    })
  }

  return (
    <Card>
      <h2>Ajouter du matériel — {store.nom}</h2>
      {create.isSuccess && <p role="status">Matériel ajouté. Tu peux en ajouter un autre.</p>}
      {apiError && <ErrorMessage message={apiError} />}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Input label="Référence" name="reference" required maxLength={50} value={values.reference} error={errors.reference}
            onChange={(event) => setValues({ ...values, reference: event.target.value })} />
          <Input label="Nom" name="nom" required maxLength={100} value={values.nom} error={errors.nom}
            onChange={(event) => setValues({ ...values, nom: event.target.value })} />
          <Input label="Description" name="description" maxLength={500} value={values.description} error={errors.description}
            onChange={(event) => setValues({ ...values, description: event.target.value })} />
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Ajout…' : 'Ajouter le matériel'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Terminer</Button>
        </div>
      </form>
    </Card>
  )
}
