import { useEventListener } from '@vueuse/core'
import { markRaw, watch } from 'vue'
import { useRoute } from 'vue-router'
import { toast } from 'vue-sonner'

import FriendAcceptedToast from '@/components/app/FriendAcceptedToast.vue'
import FriendRequestToast from '@/components/app/FriendRequestToast.vue'
import { dismissToast, replaceToast } from '@/utils/toast'

import { useAuth } from './useAuth'
import { useFriendRequestCount } from './useFriendRequestCount'
import { useReconnect, useSocialEvent } from './useRealtime'
import { useRelationshipChange } from './useRelationshipChange'

const requestKey = (requestId: number) => `friend-request-${requestId}`

// Counts friend requests, and announces them on every page. Once, in App.vue
export const useFriendNotifications = () => {
  const route = useRoute()
  const { currentUser } = useAuth()
  const { refresh, adjust } = useFriendRequestCount()

  // These tabs show new requests by themselves
  const isShowingRequests = () =>
    route.path === '/friends' && ['home', 'requests'].includes(String(route.query.tab ?? 'home'))

  watch(() => currentUser.value?.id, refresh, { immediate: true })
  useEventListener(window, 'focus', refresh)
  useReconnect(refresh)
  // Answering or blocking may have closed a request
  useRelationshipChange(refresh)

  useSocialEvent(
    ['FRIEND_REQUEST_RECEIVED', 'FRIEND_REQUEST_CANCELED', 'FRIEND_REQUEST_ACCEPTED'],
    (event) => {
      switch (event.type) {
        case 'FRIEND_REQUEST_RECEIVED': {
          adjust(1)
          if (isShowingRequests()) break
          const { request } = event.data
          toast.custom(markRaw(FriendRequestToast), {
            id: replaceToast(requestKey(request.id)),
            duration: Infinity,
            componentProps: { request },
          })
          break
        }
        case 'FRIEND_REQUEST_CANCELED':
          adjust(-1)
          dismissToast(requestKey(event.data.requestId))
          break
        case 'FRIEND_REQUEST_ACCEPTED': {
          const { user } = event.data
          toast.custom(markRaw(FriendAcceptedToast), {
            id: replaceToast(`friend-accepted-${user.id}`),
            duration: Infinity,
            componentProps: { user },
          })
          break
        }
      }
    },
  )
}
