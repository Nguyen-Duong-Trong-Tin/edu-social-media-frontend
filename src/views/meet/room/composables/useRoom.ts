import type { Room, RoomEvent, RoomEventCallbacks } from 'livekit-client'
import { onScopeDispose, shallowRef } from 'vue'
import type { ShallowRef } from 'vue'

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

// Something about the room, read again after each of the events
export const useRoomValue = <T>(
  events: RoomEvent[],
  read: (room: Room) => T,
): Readonly<ShallowRef<T>> => {
  const room = useRoom()
  const value = shallowRef(read(room))
  useRoomEvent(events, () => {
    value.value = read(room)
  })
  return value
}
