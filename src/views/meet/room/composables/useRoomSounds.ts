import { RoomEvent } from 'livekit-client'
import { toast } from 'vue-sonner'

import { playChime } from '@/utils/sound'
import { replaceToast } from '@/utils/toast'

import { parseParticipantMeta } from '../../utils/roomMetadata'
import { useMeetingUi } from './useMeetingUi'
import { useMyRole } from './useMyRole'
import { useRoom, useRoomEvent } from './useRoom'

// In bigger meetings somebody comes and goes all the time
const MAX_PEOPLE_FOR_SOUNDS = 8

// Sounds for people coming and going, and news of raised hands for the hosts. Once in the room
export const useRoomSounds = () => {
  const room = useRoom()
  const { panel } = useMeetingUi()
  const { canModerate } = useMyRole()
  const isSmall = () => room.remoteParticipants.size + 1 <= MAX_PEOPLE_FOR_SOUNDS

  useRoomEvent(RoomEvent.ParticipantConnected, () => {
    if (isSmall()) playChime('join')
  })
  useRoomEvent(RoomEvent.ParticipantDisconnected, () => {
    if (isSmall()) playChime('leave')
  })

  useRoomEvent(RoomEvent.ParticipantMetadataChanged, (previous, participant) => {
    if (!canModerate.value || participant.isLocal) return
    const { metadata, name, identity } = participant
    const { handRaisedAt, fullName } = parseParticipantMeta(metadata, name)
    if (!handRaisedAt || parseParticipantMeta(previous).handRaisedAt) return

    playChime('hand')
    toast.info(`${fullName} đã giơ tay`, {
      id: replaceToast(`hand-${identity}`),
      action: {
        label: 'Mở danh sách',
        onClick: () => {
          panel.value = 'people'
        },
      },
    })
  })
}
