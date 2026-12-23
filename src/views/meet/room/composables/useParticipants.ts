import { allParticipantRoomEvents } from '@livekit/components-core'
import { RoomEvent, Track } from 'livekit-client'
import type { Participant, Room } from 'livekit-client'

import type { Tile } from '../../utils/tiles'
import { useRoomValue } from './useRoom'

const getParticipants = (room: Room): Participant[] => [
  room.localParticipant,
  ...room.remoteParticipants.values(),
]

// Everyone in the room, me first. Also changes with the names and the metadata of the people
export const useParticipants = () =>
  useRoomValue(
    [
      RoomEvent.ConnectionStateChanged,
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.ParticipantMetadataChanged,
      RoomEvent.ParticipantNameChanged,
    ],
    getParticipants,
  )

// Everyone and the screens they share, first those with a camera
const getTiles = (room: Room) => {
  const tiles: Tile[] = []
  const withoutCamera: Tile[] = []
  for (const participant of getParticipants(room)) {
    const camera = participant.getTrackPublication(Track.Source.Camera)
    const screen = participant.getTrackPublication(Track.Source.ScreenShare)
    if (camera) tiles.push({ participant, source: camera.source, publication: camera })
    else withoutCamera.push({ participant, source: Track.Source.Camera })
    if (screen) tiles.push({ participant, source: screen.source, publication: screen })
  }
  return [...tiles, ...withoutCamera]
}

// Also changes when somebody starts to speak, as this moves the tiles
export const useTiles = () => useRoomValue(allParticipantRoomEvents, getTiles)
