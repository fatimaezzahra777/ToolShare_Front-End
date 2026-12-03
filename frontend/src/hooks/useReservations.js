import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelReservation, createReservation, getAllReservations, getMyReservations, getReservations, recordHandover, recordReturn } from '../services/reservationService.js'

const STATUSES = ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE']

export const useReservations = () => useQuery({
  queryKey: ['reservations', 'dashboard'],
  queryFn: getAllReservations,
})

export const useMyReservations = () => useQuery({
  queryKey: ['reservations', 'mine'],
  queryFn: getMyReservations,
})

function useReservationMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['reservations'] }),
      queryClient.invalidateQueries({ queryKey: ['equipment'] }),
    ]),
  })
}

export const useCreateReservation = () => useReservationMutation(createReservation)
export const useCancelReservation = () => useReservationMutation(cancelReservation)
export const useRecordHandover = () => useReservationMutation(recordHandover)
export const useRecordReturn = () => useReservationMutation(recordReturn)

export const useReservationStatusCounts = () => useQueries({
  queries: STATUSES.map((statut) => ({
    queryKey: ['reservations', 'status-count', statut],
    queryFn: () => getReservations({ statut, page: 1, limit: 1 }),
  })),
})
