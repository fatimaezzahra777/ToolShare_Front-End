import { Link } from 'react-router-dom'

export default function Forbidden() {
  return (
    <main className="main-content">
      <h1>Accès refusé</h1>
      <p>Vous n’avez pas le droit d’ouvrir cet espace.</p>
      <Link to="/app">Retour à l’accueil</Link>
    </main>
  )
}
