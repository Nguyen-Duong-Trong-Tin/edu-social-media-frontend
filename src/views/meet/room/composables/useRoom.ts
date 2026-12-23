import type { Room, RoomEventCallbacks } from 'livekit-client'
import { onScopeDispose } from 'vue'

import { createContext } from '@/utils/context'

export const [provideRoom, useRoom] = createContext('Room', (room: Room) => room)

// Listens to the room while the component is there
export const useRoomEvent = <E extends keyof RoomEventCallbacks>(
  event: E | E[],
  handler: RoomEventCallbacks[E],
) => {
  const room = useRoom()
  const events = Array.isArray(event) ? event : [event]
  events.forEach((name) => room.on(name, handler))
  onScopeDispose(() => events.forEach((name) => room.off(name, handler)))
}
