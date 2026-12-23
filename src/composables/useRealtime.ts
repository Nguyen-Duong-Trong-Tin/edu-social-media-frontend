import { onScopeDispose, watch } from 'vue'

import type {
  MeetingEvent,
  MeetingEventType,
  SocialEvent,
  SocialEventType,
} from '@/interfaces/realtime'
import {
  connectRealtime,
  disconnectRealtime,
  isRealtimeLost,
  onMeetingEvent,
  onRealtimeConnection,
  onSocialEvent,
} from '@/utils/realtime'

import { useAuth } from './useAuth'

// Keeps the connection open while a user is logged in. Once, in App.vue
export const useRealtimeConnection = () => {
  const { currentUser } = useAuth()

  watch(
    () => currentUser.value?.id,
    (userId, _, onCleanup) => {
      if (!userId) return
      connectRealtime()
      onCleanup(disconnectRealtime)
    },
    { immediate: true },
  )
}

// Listens to realtime events of the given types while the component is there
export const useMeetingEvent = <T extends MeetingEventType>(
  types: T | T[],
  handler: (event: MeetingEvent<T>) => void,
) => {
  const wanted: MeetingEventType[] = Array.isArray(types) ? types : [types]
  onScopeDispose(
    onMeetingEvent((event) => {
      if (wanted.includes(event.type)) handler(event as MeetingEvent<T>)
    }),
  )
}

export const useSocialEvent = <T extends SocialEventType>(
  types: T | T[],
  handler: (event: SocialEvent<T>) => void,
) => {
  const wanted: SocialEventType[] = Array.isArray(types) ? types : [types]
  onScopeDispose(
    onSocialEvent((event) => {
      if (wanted.includes(event.type)) handler(event as SocialEvent<T>)
    }),
  )
}

// Runs when the connection is back: events sent in the meantime were lost
export const useReconnect = (handler: () => void) => {
  let wasLost = isRealtimeLost()
  onScopeDispose(
    onRealtimeConnection((connected) => {
      if (connected && wasLost) handler()
      wasLost = !connected
    }),
  )
}
