import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'


const fields = [
  { name: 'nom', label: 'Nom', required: true, maxLength: 100 },
  { name: 'localisation', label: 'Localisation', maxLength: 200 },
]

export default function StoreForm({ store, onSubmit, onCancel, submitting, apiError }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, store?.[f.name] ?? ''])))
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    for (const f of fields) {
      const value = values[f.name].trim()
      if (f.required && !value) found[f.name] = `${f.label} : ce champ est obligatoire.`
      else if (f.maxLength && value.length > f.maxLength) {
        found[f.name] = `${f.label} : ${f.maxLength} caractères maximum.`
      }
    }
    setErrors(found)
    if (Object.keys(found).length) return
    const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))
    onSubmit(clean)
  }

  return (
    <Card>
      <h2>{store ? 'Modifier le magasin' : 'Nouveau magasin'}</h2>
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <ErrorMessage message={apiError} />}
        <div className="form-grid">
          {fields.map((f) => (
            <Input
              key={f.name}
              label={f.label}
              name={f.name}
              maxLength={f.maxLength}
              required={f.required}
              value={values[f.name]}
              error={errors[f.name]}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
            />
          ))}
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Annuler</Button>
        </div>
      </form>
    </Card>
  )
}
