import { listAllPages, listPage } from './resource.js'
import api from '../api/client.js'

export const getEquipment = (params) => listPage('/materiels', params, 'materiels')
export const getAllEquipment = () => listAllPages('/materiels', 'materiels')
export const createEquipment = async (payload) => (await api.post('/materiels', payload)).data
export const updateEquipment = async ({ id, ...payload }) => (await api.patch(`/materiels/${id}`, payload)).data
export const deleteEquipment = async (id) => (await api.patch(`/materiels/${id}/desactiver`)).data
export const setEquipmentAvailable = async ({ id, available }) =>
  (await api.patch(`/materiels/${id}/${available ? 'remise-en-service' : 'indisponible'}`)).data
