import { ref, shallowRef, watch } from 'vue'

import { getFriendsApi } from '@/apis/friends'
import type { IFriend, IUserProfile } from '@/interfaces/friends'

const PREVIEW_SIZE = 9

// The first friends of someone. Null until loaded
export const useFriendsPreview = (getProfile: () => IUserProfile | null) => {
  const friends = shallowRef<IFriend[] | null>(null)
  const hasFailed = ref(false)

  watch(
    () => {
      const profile = getProfile()
      // Nothing is shown of people who are blocked
      return profile?.relationship.status === 'BLOCKED' ? undefined : profile?.id
    },
    () => {
      friends.value = null
      hasFailed.value = false
    },
    // Before the load below
    { flush: 'sync' },
  )
  watch(
    // The number changes when someone is added or removed
    () => {
      const profile = getProfile()
      if (!profile || profile.relationship.status === 'BLOCKED') return null
      return `${profile.id} ${profile.friendCount}`
    },
    async (key, _, onCleanup) => {
      const userId = getProfile()?.id
      if (!key || !userId) return
      let isOutdated = false
      onCleanup(() => {
        isOutdated = true
      })
      try {
        const { data } = await getFriendsApi({ userId, size: PREVIEW_SIZE })
        if (isOutdated) return
        friends.value = data.items
        hasFailed.value = false
      } catch {
        if (!isOutdated) hasFailed.value = true
      }
    },
    { immediate: true },
  )

  return { friends, hasFailed }
}
