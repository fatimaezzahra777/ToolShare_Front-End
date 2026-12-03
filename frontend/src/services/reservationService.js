import api from '../api/client.js'
import { listAllPages, listPage } from './resource.js'

export const getReservations = (params) => listPage('/reservations', params, 'reservations')
export const getAllReservations = () => listAllPages('/reservations', 'reservations')
export const getMyReservations = () => listAllPages('/reservations/mes-reservations', 'reservations')
export const createReservation = async (payload) => (await api.post('/reservations', payload)).data
export const cancelReservation = async (id) => (await api.patch(`/reservations/${id}/annuler`)).data
export const recordHandover = async (id) => (await api.patch(`/reservations/${id}/remise`)).data
export const recordReturn = async ({ id, ...payload }) => (await api.patch(`/reservations/${id}/retour`, payload)).data
