import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Input from '../../components/ui/Input.jsx'
import Loader from '../../components/ui/Loader.jsx'
import '../../App.css'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { login, user, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <Loader />
  if (user) return <Navigate to="/app" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const nextErrors = {}
    const normalizedEmail = email.trim()
    if (!normalizedEmail) nextErrors.email = 'L’adresse email est obligatoire.'
    else if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Saisis une adresse email valide (ex. nom@domaine.fr).'
    if (!motDePasse) nextErrors.motDePasse = 'Le mot de passe est obligatoire.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      await login({ email: normalizedEmail, motDePasse })
      navigate('/app', { replace: true })
    } catch (err) {
      const status = err.response?.status
      setError(status === 403
        ? 'Ce compte est désactivé. Contacte un administrateur.'
        : status === 401
          ? 'Email ou mot de passe incorrect.'
          : err.response?.data?.message || 'Connexion impossible. Vérifie que l’API est démarrée.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside" aria-label="ToolShare">
        <div className="auth-brand">Tool<span>Share</span></div>
        <div className="auth-intro">
          <p className="eyebrow">La location professionnelle, simplifiée</p>
          <h1>Le bon matériel.<br />Au bon moment.</h1>
          <p>Connecte-toi pour retrouver tes magasins, ton matériel et tes réservations.</p>
        </div>
        <div className="auth-aside-footer">Plateforme de gestion de matériel professionnel</div>
      </section>
      <section className="auth-main">
        <Card>
          <div className="login-heading">
            <span className="login-mark" aria-hidden="true">TS</span>
            <p className="eyebrow">Bienvenue sur ToolShare</p>
            <h2>Connexion</h2>
            <p>Entre tes identifiants pour accéder à ton espace.</p>
          </div>
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {error && <ErrorMessage message={error} />}
            <Input label="Adresse email" type="email" name="email" autoComplete="username" placeholder="nom@exemple.ma" value={email} error={fieldErrors.email} onChange={(event) => setEmail(event.target.value)} required />
            <Input label="Mot de passe" type="password" name="motDePasse" autoComplete="current-password" placeholder="••••••••" value={motDePasse} error={fieldErrors.motDePasse} onChange={(event) => setMotDePasse(event.target.value)} required />
            <Button type="submit" disabled={submitting}>{submitting ? 'Connexion en cours…' : 'Se connecter'}</Button>
          </form>
          <p className="login-help">Besoin d’un compte ? Contacte l’administrateur de ta plateforme.</p>
        </Card>
      </section>
    </main>
  )
}
