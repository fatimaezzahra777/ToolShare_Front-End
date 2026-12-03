import { useState } from 'react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Table from '../../components/ui/Table.jsx'
import { useAssignManagerStore, useCreateUser, useSetUserActive, useUsers } from '../../hooks/useUsers.js'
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
  const assignStore = useAssignManagerStore()
  const [showForm, setShowForm] = useState(false)
  const [editingManagerId, setEditingManagerId] = useState(null)
  const [managerStore, setManagerStore] = useState('')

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
      : assignStore.isError
        ? assignStore.error.response?.data?.message || 'Affectation du magasin impossible.'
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
            render: (user) => {
              if (user.role === 'ADMIN') return '—'
              const userId = user._id ?? user.id
              return (
                <div className="form-actions">
                  <Button variant="secondary" disabled={setActive.isPending} onClick={() => {
                    const active = !user.actif
                    const action = active ? 'réactiver' : 'désactiver'
                    if (window.confirm(`Confirmer : ${action} le compte de ${user.nom} ?`)) {
                      setActive.mutate({ id: userId, active })
                    }
                  }}>{user.actif ? 'Désactiver' : 'Réactiver'}</Button>
                  {user.role === 'GESTIONNAIRE' && (editingManagerId === userId ? (
                    <>
                      <select aria-label={`Magasin de ${user.nom}`} value={managerStore}
                        onChange={(event) => setManagerStore(event.target.value)}>
                        <option value="">Choisir un magasin</option>
                        {stores.data.filter((store) => store.actif).map((store) => (
                          <option key={store._id ?? store.id} value={store._id ?? store.id}>{store.nom}</option>
                        ))}
                      </select>
                      <Button disabled={!managerStore || assignStore.isPending} onClick={() => assignStore.mutate(
                        { id: userId, magasin: managerStore },
                        { onSuccess: () => setEditingManagerId(null) },
                      )}>{assignStore.isPending ? 'Enregistrement…' : 'Enregistrer'}</Button>
                      <Button variant="secondary" onClick={() => setEditingManagerId(null)}>Annuler</Button>
                    </>
                  ) : (
                    <Button variant="secondary" onClick={() => {
                      setManagerStore(user.magasin?._id ?? user.magasin?.id ?? '')
                      setEditingManagerId(userId)
                      assignStore.reset()
                    }}>Affecter un magasin</Button>
                  ))}
                </div>
              )
            },
          },
        ]} rows={users.data} empty="Aucun utilisateur." />
      </div>
    </>
  )
}
