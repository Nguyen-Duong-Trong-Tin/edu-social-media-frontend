import { Client } from '@stomp/stompjs'

import { verifyTokenAuthApi } from '@/apis/auth'
import configs from '@/configs'
import type { MeetingEvent, SocialEvent } from '@/interfaces/realtime'

import { getAccessToken } from './session'

type EventHandler<T> = (event: T) => void
type ConnectionHandler = (connected: boolean) => void

// Every handler of a queue shares one subscription
const createQueue = <T>(destination: string) => {
  const handlers = new Set<EventHandler<T>>()

  return {
    subscribe: () => {
      client.subscribe(destination, ({ body }) => {
        const event = JSON.parse(body) as T
        handlers.forEach((handler) => {
          try {
            handler(event)
          } catch (error) {
            console.error(error)
          }
        })
      })
    },
    listen: (handler: EventHandler<T>) => {
      handlers.add(handler)
      return () => {
        handlers.delete(handler)
      }
    },
  }
}

const meetingQueue = createQueue<MeetingEvent>('/user/queue/meetings')
const socialQueue = createQueue<SocialEvent>('/user/queue/social')
const connectionHandlers = new Set<ConnectionHandler>()

let isRefused = false
let isLost = false

const emitConnection = (connected: boolean) =>
  connectionHandlers.forEach((handler) => handler(connected))

const client = new Client({
  brokerURL: configs.WS_URL,
  reconnectDelay: 5000,
  heartbeatIncoming: 10000,
  heartbeatOutgoing: 10000,

  beforeConnect: async () => {
    if (isRefused) {
      // axiosApi renews an expired token, or ends the session when it cannot
      isRefused = false
      await verifyTokenAuthApi().catch(() => undefined)
    }
    client.connectHeaders = { Authorization: `Bearer ${getAccessToken()}` }
  },

  // Runs after every reconnect too, and the subscriptions of the old connection are gone
  onConnect: () => {
    meetingQueue.subscribe()
    socialQueue.subscribe()
    isLost = false
    emitConnection(true)
  },

  onStompError: () => {
    isRefused = true
  },

  onWebSocketClose: () => {
    isLost = true
    emitConnection(false)
  },
})

// The connection broke, and is not back yet
export const isRealtimeLost = () => isLost

export const connectRealtime = () => client.activate()

export const disconnectRealtime = () => {
  client.deactivate().catch(() => undefined)
  emitConnection(false)
}

// Returns the function that stops listening, also below
export const onMeetingEvent = meetingQueue.listen

export const onSocialEvent = socialQueue.listen

export const onRealtimeConnection = (handler: ConnectionHandler) => {
  connectionHandlers.add(handler)
  return () => {
    connectionHandlers.delete(handler)
  }
}
