import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignManagerStore, createUser, getUsers, setUserActive } from '../services/userService.js'

export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: getUsers })

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useSetUserActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setUserActive,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useAssignManagerStore() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: assignManagerStore,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}
