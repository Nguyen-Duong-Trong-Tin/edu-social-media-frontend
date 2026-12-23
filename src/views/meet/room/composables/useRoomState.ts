import { RoomEvent } from 'livekit-client'
import { computed } from 'vue'

import { createContext } from '@/utils/context'

import { parseRoomMetadata } from '../../utils/roomMetadata'
import type { IRoomMetadata } from '../../utils/roomMetadata'
import { useMeetingUi } from './useMeetingUi'
import { useRoomValue } from './useRoom'

// Settings, recording and captions of the meeting, the same for everyone in the room
export const [provideRoomState, useRoomState] = createContext('RoomState', () => {
  const { meeting, join, breakout } = useMeetingUi()
  const metadata = useRoomValue(
    [RoomEvent.RoomMetadataChanged, RoomEvent.ConnectionStateChanged],
    (room) => room.metadata,
  )

  const beforeConnecting: IRoomMetadata = {
    meetingId: meeting.id,
    code: meeting.code,
    sessionId: join.sessionId,
    title: meeting.title,
    settings: {
      accessType: meeting.accessType,
      allowScreenShare: meeting.allowScreenShare,
      allowChat: meeting.allowChat,
      allowReactions: meeting.allowReactions,
      allowMicrophone: meeting.allowMicrophone,
      allowCamera: meeting.allowCamera,
      muteOnEntry: meeting.muteOnEntry,
      allowGuests: meeting.allowGuests,
    },
    recording: {
      active: meeting.recordingActive && !breakout,
      recordingId: null,
      startedByName: null,
    },
    captions: { active: false },
    transcript: { active: false },
    notes: { active: false },
  }

  return computed(() => parseRoomMetadata(metadata.value, beforeConnecting))
})
