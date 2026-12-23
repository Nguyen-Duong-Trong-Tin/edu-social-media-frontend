import type { ActionContext } from 'vuex'

import { logoutAuthApi, meUserAuthApi } from '@/apis/auth'
import type { IRootState } from '@/interfaces'
import type { IAuthState } from '@/interfaces/auth'
import type { IUser } from '@/interfaces/users'
import { clearSession, getAccessToken } from '@/utils/session'

const state = (): IAuthState => {
  return {
    currentUser: null,
    isLoading: Boolean(getAccessToken()),
  }
}

const getters = {}

const mutations = {
  setCurrentUserMutation(state: IAuthState, user: IUser | null) {
    state.currentUser = user
    state.isLoading = false
  },
}

const actions = {
  async loadMeAction(context: ActionContext<IAuthState, IRootState>) {
    try {
      const user = getAccessToken() ? (await meUserAuthApi()).data : null
      context.commit('setCurrentUserMutation', user)
    } catch {
      // Keep the user on a temporary failure, drop it when the session is over
      context.commit('setCurrentUserMutation', getAccessToken() ? context.state.currentUser : null)
    }
  },
  async logoutAction(context: ActionContext<IAuthState, IRootState>) {
    try {
      await logoutAuthApi()
    } catch {
      // Logging out on this device must work even when the backend fails
    }
    clearSession()
    context.commit('setCurrentUserMutation', null)
  },
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
}
