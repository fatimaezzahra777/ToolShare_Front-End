import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'

export default function ManagerEquipmentForm({ equipment, onSubmit, onCancel, submitting, apiError }) {
  const [values, setValues] = useState({
    reference: equipment?.reference ?? '',
    nom: equipment?.nom ?? '',
    description: equipment?.description ?? '',
  })
  const [errors, setErrors] = useState({})

  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.reference.trim()) nextErrors.reference = 'La référence est obligatoire.'
    if (values.reference.trim().length > 50) nextErrors.reference = 'La référence ne doit pas dépasser 50 caractères.'
    if (!values.nom.trim()) nextErrors.nom = 'Le nom est obligatoire.'
    if (values.nom.trim().length > 100) nextErrors.nom = 'Le nom ne doit pas dépasser 100 caractères.'
    if (values.description.trim().length > 500) nextErrors.description = 'La description ne doit pas dépasser 500 caractères.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    onSubmit({
      reference: values.reference.trim(),
      nom: values.nom.trim(),
      description: values.description.trim(),
    })
  }

  return (
    <Card>
      <h2>{equipment ? 'Modifier le matériel' : 'Ajouter du matériel'}</h2>
      {apiError && <ErrorMessage message={apiError} />}
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Input label="Référence" name="reference" required maxLength={50} value={values.reference} error={errors.reference}
            onChange={(event) => setValues({ ...values, reference: event.target.value })} />
          <Input label="Nom" name="nom" required maxLength={100} value={values.nom} error={errors.nom}
            onChange={(event) => setValues({ ...values, nom: event.target.value })} />
          <Input label="Description" name="description" maxLength={500} value={values.description} error={errors.description}
            onChange={(event) => setValues({ ...values, description: event.target.value })} />
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={submitting}>{submitting ? 'Enregistrement…' : 'Enregistrer'}</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Annuler</Button>
        </div>
      </form>
    </Card>
  )
}
