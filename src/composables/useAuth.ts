import { computed } from 'vue'
import { useStore } from 'vuex'

import type { IUser } from '@/interfaces/users'

export const useAuth = () => {
  const store = useStore()

  return {
    currentUser: computed<IUser | null>(() => store.state.auth.currentUser),
    isLoading: computed<boolean>(() => store.state.auth.isLoading),
    setCurrentUser: (user: IUser | null) => store.commit('auth/setCurrentUserMutation', user),
    refreshMe: (): Promise<void> => store.dispatch('auth/loadMeAction'),
    logout: (): Promise<void> => store.dispatch('auth/logoutAction'),
  }
}
