import api from '../api/client.js'
import { list } from './resource.js'

export const getStores = () => list('/magasins', undefined, 'magasins')
export const createStore = async (payload) => (await api.post('/magasins', payload)).data
export const updateStore = async ({ id, ...payload }) => (await api.patch(`/magasins/${id}`, payload)).data
export const setStoreActive = async ({ id, active }) =>
  (await api.patch(`/magasins/${id}/${active ? 'activer' : 'desactiver'}`)).data
