import api from '../api/client.js'
import { list } from './resource.js'

export const getUsers = () => list('/users', undefined, 'users')
export const createUser = async (payload) => (await api.post('/users', payload)).data
export const setUserActive = async ({ id, active }) =>
  (await api.patch(`/users/${id}/${active ? 'activer' : 'desactiver'}`)).data
export const assignManagerStore = async ({ id, magasin }) =>
  (await api.patch(`/admin/gestionnaires/${id}/magasin`, { magasin })).data
