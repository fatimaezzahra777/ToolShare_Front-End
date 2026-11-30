import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Loader from '../../components/ui/Loader.jsx'
import Table from '../../components/ui/Table.jsx'
import { useCreateStore, useSetStoreActive, useStores, useUpdateStore } from '../../hooks/useStores.js'
import StoreForm from './StoreForm.jsx'
import EquipmentForm from './EquipmentForm.jsx'


const columns = (onEdit) => [
  { label: 'Nom', render: (s) => s.nom },
  { label: 'Localisation', render: (s) => s.localisation || '—' },
  { label: 'Action', render: (s) => <Button variant="secondary" onClick={() => onEdit(s)}>Modifier</Button> },
]

export default function AdminStores() {
  const { data: stores, isLoading, isError } = useStores()
  const create = useCreateStore()
  const update = useUpdateStore()
  const setActive = useSetStoreActive()
  const [editing, setEditing] = useState(null) // null | 'new' | objet magasin
  const [addingTo, setAddingTo] = useState(null)

  if (isLoading) return <Loader />
  if (isError) return <ErrorMessage message="Impossible de charger les magasins." />

  const mutation = editing === 'new' ? create : update
  const apiError = mutation.isError
    ? mutation.error.response?.data?.message || 'Enregistrement impossible.'
    : ''

  function handleSubmit(values) {
    const payload = editing === 'new' ? values : { id: editing._id ?? editing.id, ...values }
    mutation.mutate(payload, {
      onSuccess: (result) => {
        setEditing(null)
        if (editing === 'new') setAddingTo(result.magasin)
      },
    })
  }

  function open(target) {
    create.reset()
    update.reset()
    setAddingTo(null)
    setEditing(target)
  }

  return (
    <>
      <div className="page-header">
        <h1>Magasins</h1>
        <Button onClick={() => open('new')}>Nouveau magasin</Button>
      </div>
      {editing && (
        <StoreForm
          key={editing === 'new' ? 'new' : editing._id ?? editing.id}
          store={editing === 'new' ? null : editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
          submitting={mutation.isPending}
          apiError={apiError}
        />
      )}
      {addingTo && <EquipmentForm store={addingTo} onCancel={() => setAddingTo(null)} />}
      {setActive.isError && <ErrorMessage message={setActive.error.response?.data?.message || 'Modification du magasin impossible.'} />}
      <div style={{ marginTop: 20 }}>
        <Table columns={[
          ...columns(open).slice(0, 2),
          {
            label: 'Actions',
            render: (store) => (
              <div className="form-actions">
                <Button variant="secondary" onClick={() => open(store)}>Modifier</Button>
                <Button variant="secondary" onClick={() => { setEditing(null); setAddingTo(store) }}>
                  Ajouter du matériel
                </Button>
                <Button variant="secondary" disabled={setActive.isPending} onClick={() => {
                  const active = !store.actif
                  const action = active ? 'réactiver' : 'désactiver'
                  if (window.confirm(`Confirmer : ${action} le magasin ${store.nom} ?`)) {
                    setActive.mutate({ id: store._id ?? store.id, active })
                  }
                }}>{store.actif ? 'Désactiver' : 'Réactiver'}</Button>
              </div>
            ),
          },
        ]} rows={stores} empty="Aucun magasin pour le moment." />
      </div>
    </>
  )
}
