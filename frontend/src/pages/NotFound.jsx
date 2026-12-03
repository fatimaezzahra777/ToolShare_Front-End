import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="main-content">
      <h1>Page introuvable</h1>
      <p>La page demandée n’existe pas.</p>
      <Link to="/app">Retour à l’accueil</Link>
    </main>
  )
}
