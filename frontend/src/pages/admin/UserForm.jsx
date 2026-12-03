import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'

const roles = [
  { value: 'UTILISATEUR', label: 'Client' },
  { value: 'GESTIONNAIRE', label: 'Manager' },
]
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function UserForm({ stores, onSubmit, onCancel, submitting, apiError }) {
  const [values, setValues] = useState({
    nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '',
  })
  const [errors, setErrors] = useState({})

  const set = (name) => (e) => setValues({ ...values, [name]: e.target.value })

  function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    if (!values.nom.trim()) found.nom = 'Le nom est obligatoire.'
    if (!emailPattern.test(values.email.trim())) found.email = 'Saisis une adresse email valide (ex. nom@domaine.fr).'
    if (values.motDePasse.length < 8) found.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères.'
    const selectedStore = stores.find((store) =>
      String(store._id ?? store.id) === values.magasin && store.actif !== false)
    if (values.role === 'GESTIONNAIRE' && !selectedStore) {
      found.magasin = 'Choisis un magasin actif pour ce manager.'
    }
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      nom: values.nom.trim(),
      email: values.email.trim(),
      motDePasse: values.motDePasse,
      role: values.role,
    }
    if (values.role === 'GESTIONNAIRE') payload.magasin = values.magasin
    onSubmit(payload)
  }

  return (
    <Card>
      <h2>Nouveau compte</h2>
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <ErrorMessage message={apiError} />}
        <div className="form-grid">
          <Input label="Nom" name="nom" required autoComplete="name" value={values.nom} error={errors.nom} onChange={set('nom')} />
          <Input label="Email" type="email" name="email" required autoComplete="off" value={values.email}
            error={errors.email} onChange={set('email')} />
          <Input label="Mot de passe" type="password" name="motDePasse" required minLength={8} autoComplete="new-password"
            value={values.motDePasse} error={errors.motDePasse} onChange={set('motDePasse')} />
          <label className="field">
            Rôle
            <select value={values.role} onChange={set('role')}>
              {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </label>
          {values.role === 'GESTIONNAIRE' && (
            <label className="field">
              Magasin
              <select value={values.magasin} onChange={set('magasin')}>
                <option value="">Choisir un magasin</option>
                {stores.filter((store) => store.actif !== false).map((s) => (
                  <option key={s._id ?? s.id} value={s._id ?? s.id}>{s.nom}</option>
                ))}
              </select>
              {errors.magasin && <span className="field-error">{errors.magasin}</span>}
            </label>
          )}
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Création…' : 'Créer le compte'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Annuler</Button>
        </div>
      </form>
    </Card>
  )
}
