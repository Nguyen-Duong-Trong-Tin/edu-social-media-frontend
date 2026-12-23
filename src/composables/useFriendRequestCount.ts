import { computed } from 'vue'
import { useStore } from 'vuex'

// Friend requests waiting for an answer
export const useFriendRequestCount = () => {
  const store = useStore()
  const count = computed<number>(() => store.state.friends.receivedRequestCount)

  return {
    count,
    refresh: (): Promise<void> => store.dispatch('friends/findReceivedRequestCountAction'),
    adjust: (delta: number) =>
      store.commit('friends/setReceivedRequestCountMutation', count.value + delta),
  }
}
