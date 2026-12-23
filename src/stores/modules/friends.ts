import type { ActionContext } from 'vuex'

import { getRequestCountApi } from '@/apis/friends'
import type { IRootState } from '@/interfaces'
import type { IFriendsState } from '@/interfaces/friends'
import { getAccessToken } from '@/utils/session'

const state = (): IFriendsState => {
  return {
    receivedRequestCount: 0,
  }
}

const getters = {}

const mutations = {
  setReceivedRequestCountMutation(state: IFriendsState, count: number) {
    state.receivedRequestCount = Math.max(0, count)
  },
}

const actions = {
  async findReceivedRequestCountAction(context: ActionContext<IFriendsState, IRootState>) {
    if (!getAccessToken()) {
      context.commit('setReceivedRequestCountMutation', 0)
      return
    }
    try {
      const { data } = await getRequestCountApi()
      context.commit('setReceivedRequestCountMutation', data.received)
    } catch {
      // The old number is better than none
    }
  },
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
}
