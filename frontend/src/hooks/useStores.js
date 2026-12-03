import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createStore, getStores, setStoreActive, updateStore } from '../services/storeService.js'

export const useStores = () => useQuery({ queryKey: ['stores'], queryFn: getStores })

function useStoreMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stores'] }),
  })
}

export const useCreateStore = () => useStoreMutation(createStore)
export const useUpdateStore = () => useStoreMutation(updateStore)
export const useSetStoreActive = () => useStoreMutation(setStoreActive)
