import { RoomEvent } from 'livekit-client'
import type { RemoteParticipant, Room } from 'livekit-client'

import { useRoomEvent } from './useRoom'

const encoder = new TextEncoder()
const decoder = new TextDecoder()

// Null when the payload is not JSON: the programs of others can send anything
const decode = <T>(payload: Uint8Array): T | null => {
  try {
    return JSON.parse(decoder.decode(payload)) as T
  } catch {
    return null
  }
}

const useRoomData = <T>(
  topic: string,
  handler: (data: T, participant?: RemoteParticipant) => void,
) =>
  useRoomEvent(RoomEvent.DataReceived, (payload, participant, _kind, receivedTopic) => {
    if (receivedTopic !== topic) return
    const data = decode<T>(payload)
    if (data) handler(data, participant)
  })

// What the backend tells everyone in the room
export const useServerData = <T>(topic: string, handler: (data: T) => void) =>
  useRoomData<T>(topic, (data, participant) => {
    // Anyone in the room can publish on this topic too, but not without a participant
    if (!participant) handler(data)
  })

// What the others in the room publish. Nothing in it can be trusted, not even who they claim to be
export const useParticipantData = (
  topic: string,
  handler: (data: Record<string, unknown>, participant: RemoteParticipant) => void,
) =>
  useRoomData<Record<string, unknown>>(topic, (data, participant) => {
    if (participant) handler(data, participant)
  })

// What is not reliable may get lost, but it is faster
export const publishData = (room: Room, topic: string, data: unknown, reliable: boolean) => {
  room.localParticipant
    .publishData(encoder.encode(JSON.stringify(data)), { topic, reliable })
    .catch(() => undefined)
}
