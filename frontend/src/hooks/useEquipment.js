import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createEquipment, deleteEquipment, getAllEquipment, getEquipment, setEquipmentAvailable, updateEquipment } from '../services/equipmentService.js'

export const useEquipment = (params) =>
  useQuery({ queryKey: ['equipment', params], queryFn: () => getEquipment(params) })

export const useAllEquipment = () => useQuery({
  queryKey: ['equipment', 'all'],
  queryFn: getAllEquipment,
})

function useEquipmentMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['equipment'] }),
  })
}

export const useCreateEquipment = () => useEquipmentMutation(createEquipment)
export const useUpdateEquipment = () => useEquipmentMutation(updateEquipment)
export const useDeleteEquipment = () => useEquipmentMutation(deleteEquipment)
export const useSetEquipmentAvailable = () => useEquipmentMutation(setEquipmentAvailable)
