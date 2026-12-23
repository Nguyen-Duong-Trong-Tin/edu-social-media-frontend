import { RoomEvent } from 'livekit-client'
import { ref, shallowRef, watch } from 'vue'

import {
  deleteMeetingMessageApi,
  getMeetingMessagesApi,
  sendMeetingMessageApi,
} from '@/apis/meetings'
import { useAuth } from '@/composables/useAuth'
import type { IMeetingMessage } from '@/interfaces/meetings'
import { createContext } from '@/utils/context'
import { playChime } from '@/utils/sound'

import { useMeetingUi } from './useMeetingUi'
import { useRoomEvent } from './useRoom'
import { useServerData } from './useRoomData'

const PREVIEW_MS = 3000

type ChatData =
  | { type: 'MESSAGE_CREATED'; data: IMeetingMessage }
  | { type: 'MESSAGE_DELETED'; data: { id: number } }

export const [provideChat, useChat] = createContext('Chat', () => {
  const { code, panel, isGuest } = useMeetingUi()
  const { currentUser } = useAuth()
  // Oldest first
  const messages = shallowRef<IMeetingMessage[]>([])
  // Messages of others since the panel was closed
  const unread = ref(0)
  // New message to show for a moment while the panel is closed
  const preview = shallowRef<IMeetingMessage | null>(null)
  // Shown or deleted already, as the same message arrives in several ways
  const seenIds = new Set<number>()

  watch(panel, (name) => {
    if (name !== 'chat') return
    unread.value = 0
    preview.value = null
  })

  watch(preview, (message, _, onCleanup) => {
    if (!message) return
    const timeout = window.setTimeout(() => {
      preview.value = null
    }, PREVIEW_MS)
    onCleanup(() => window.clearTimeout(timeout))
  })

  // Returns the ones that are new
  const add = (incoming: IMeetingMessage[]) => {
    const added = incoming.filter(({ id }) => !seenIds.has(id))
    added.forEach(({ id }) => seenIds.add(id))
    if (added.length) {
      messages.value = [...messages.value, ...added].sort((a, b) => a.id - b.id)
    }
    return added
  }

  const drop = (id: number) => {
    seenIds.add(id)
    messages.value = messages.value.filter((message) => message.id !== id)
    if (preview.value?.id === id) preview.value = null
  }

  const load = async () => {
    if (isGuest) return
    try {
      add((await getMeetingMessagesApi(code)).data)
    } catch {
      // What is missing then comes with the next connection
    }
  }
  load()
  // Messages sent while the connection was down are only in the history
  useRoomEvent([RoomEvent.Connected, RoomEvent.Reconnected], load)

  useServerData<ChatData>('chat', ({ type, data }) => {
    if (isGuest) return
    if (type === 'MESSAGE_DELETED') {
      drop(data.id)
      return
    }
    const [message] = add([data])
    const isMine = data.userId === currentUser.value?.id
    if (!message || isMine || panel.value === 'chat') return

    unread.value += 1
    preview.value = message
    playChime('message')
  })

  return {
    messages,
    unread,
    preview,
    send: async (content: string) => {
      add([(await sendMeetingMessageApi(code, content)).data])
    },
    remove: async (id: number) => {
      await deleteMeetingMessageApi(code, id)
      drop(id)
    },
  }
})
