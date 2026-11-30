import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Table from '../../components/ui/Table.jsx'
import { useCreateUser, useSetUserActive, useUsers } from '../../hooks/useUsers.js'
import { useStores } from '../../hooks/useStores.js'
import UserForm from './UserForm.jsx'

const roleNames = { ADMIN: 'Administrateur', GESTIONNAIRE: 'Manager', UTILISATEUR: 'Client' }

const columns = [
  { label: 'Nom', render: (u) => u.nom },
  { label: 'Email', render: (u) => u.email },
  { label: 'Rôle', render: (u) => <Badge>{roleNames[u.role] ?? u.role}</Badge> },
  { label: 'Magasin', render: (u) => u.magasin?.nom ?? '—' },
]

export default function AdminUsers() {
  const users = useUsers()
  const stores = useStores()
  const create = useCreateUser()
  const setActive = useSetUserActive()
  const [showForm, setShowForm] = useState(false)

  if (users.isLoading || stores.isLoading) return <Loader />
  if (users.isError) {
    const status = users.error.response?.status
    const message = users.error.response?.data?.message
    return <ErrorMessage message={`Impossible de charger les utilisateurs${status ? ` (HTTP ${status})` : ''}${message ? ` : ${message}` : '. Vérifie la connexion à l’API.'}`} />
  }
  if (stores.isError) {
    const status = stores.error.response?.status
    const message = stores.error.response?.data?.message
    return <ErrorMessage message={`Impossible de charger les magasins${status ? ` (HTTP ${status})` : ''}${message ? ` : ${message}` : '. Vérifie la connexion à l’API.'}`} />
  }

  const apiError = create.isError
    ? create.error.response?.data?.message || 'Création impossible.'
    : setActive.isError
      ? setActive.error.response?.data?.message || 'Modification impossible.'
      : ''

  function openForm() {
    create.reset()
    setShowForm(true)
  }

  return (
    <>
      <div className="page-header">
        <h1>Utilisateurs</h1>
        <Button onClick={openForm}>Nouveau compte</Button>
      </div>
      {apiError && <ErrorMessage message={apiError} />}
      {showForm && (
        <UserForm
          stores={stores.data}
          submitting={create.isPending}
          apiError={apiError}
          onCancel={() => setShowForm(false)}
          onSubmit={(payload) => create.mutate(payload, { onSuccess: () => setShowForm(false) })}
        />
      )}
      <div style={{ marginTop: 20 }}>
        <Table columns={[
          ...columns,
          { label: 'État', render: (user) => user.role === 'ADMIN' ? '—' : user.actif ? 'Actif' : 'Désactivé' },
          {
            label: 'Action',
            render: (user) => user.role === 'ADMIN' ? '—' : (
              <Button variant="secondary" disabled={setActive.isPending} onClick={() => {
                const active = !user.actif
                const action = active ? 'réactiver' : 'désactiver'
                if (window.confirm(`Confirmer : ${action} le compte de ${user.nom} ?`)) {
                  setActive.mutate({ id: user._id ?? user.id, active })
                }
              }}>{user.actif ? 'Désactiver' : 'Réactiver'}</Button>
            ),
          },
        ]} rows={users.data} empty="Aucun utilisateur." />
      </div>
    </>
  )
}
