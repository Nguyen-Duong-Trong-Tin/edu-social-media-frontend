import axios from 'axios'
import { onScopeDispose, ref, shallowRef, watch } from 'vue'

import { getUserProfileApi } from '@/apis/users'
import type { IUserProfile } from '@/interfaces/friends'

import { useReconnect, useSocialEvent } from './useRealtime'
import { useRelationshipChange } from './useRelationshipChange'

// The public profile of someone, or of the current user, kept up to date
export const useUserProfile = (getSlug: () => string | undefined) => {
  const profile = shallowRef<IUserProfile | null>(null)
  const error = ref<'missing' | 'failed' | null>(null)
  let latestRequest: object | null = null

  const load = async () => {
    const slug = getSlug()
    if (!slug) return
    const request = {}
    latestRequest = request
    try {
      const { data } = await getUserProfileApi(slug)
      if (request !== latestRequest) return
      profile.value = data
      error.value = null
    } catch (reason) {
      if (request !== latestRequest) return
      const isMissing = axios.isAxiosError(reason) && reason.response?.status === 404
      error.value = isMissing ? 'missing' : 'failed'
    }
  }

  watch(
    getSlug,
    () => {
      profile.value = null
      error.value = null
      load()
    },
    { immediate: true },
  )
  onScopeDispose(() => {
    latestRequest = null
  })

  // The numbers also change with other people. The button on the page reports this one
  useRelationshipChange(({ userId }) => {
    if (userId !== profile.value?.id) load()
  })
  useSocialEvent('FRIEND_REQUEST_ACCEPTED', ({ data }) => {
    if (data.user.id !== profile.value?.id) load()
  })
  useReconnect(load)

  return { profile, error, load }
}
