import { useAuth } from '../auth/useAuth'
import { idOf } from '../utils/helpers'

export function useManagerStoreId() {
    const { user } = useAuth()
    return idOf(user?.magasin) ?? user?.magasin
}