import { RoomEvent } from 'livekit-client'
import type { Room } from 'livekit-client'
import { computed } from 'vue'

import { createContext } from '@/utils/context'

import { parseParticipantMeta } from '../../utils/roomMetadata'
import { useRoomValue } from './useRoom'

// One string, so that nothing changes while the order is the same
const readOrder = (room: Room) =>
  [room.localParticipant, ...room.remoteParticipants.values()]
    .map(({ identity, metadata }) => ({
      identity,
      raisedAt: parseParticipantMeta(metadata).handRaisedAt ?? 0,
    }))
    .filter(({ raisedAt }) => raisedAt)
    .sort((a, b) => a.raisedAt - b.raisedAt)
    .map(({ identity }) => identity)
    .join(' ')

// Identities of the people with a raised hand, the first one first
export const [provideRaisedHands, useRaisedHands] = createContext('RaisedHands', () => {
  const order = useRoomValue(
    [
      RoomEvent.Connected,
      RoomEvent.Reconnected,
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.ParticipantMetadataChanged,
    ],
    readOrder,
  )
  return computed(() => (order.value ? order.value.split(' ') : []))
})
