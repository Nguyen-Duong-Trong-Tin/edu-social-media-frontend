import { computed } from 'vue'

import { createContext } from '@/utils/context'
import { hasHostRights } from '@/utils/meetingAccess'

import { parseParticipantMeta } from '../../utils/roomMetadata'
import { useMeetingUi } from './useMeetingUi'
import { useMetadataText } from './useParticipant'
import { useRoom } from './useRoom'

// What I may do. The host can change it during the meeting
export const [provideMyRole, useMyRole] = createContext('MyRole', () => {
  const room = useRoom()
  const { join, breakout } = useMeetingUi()
  const metadata = useMetadataText(() => room.localParticipant)

  // There is no metadata before connecting
  const role = computed(() =>
    metadata.value ? parseParticipantMeta(metadata.value).role : join.role,
  )
  const isOrganizer = computed(() => hasHostRights(role.value))

  return {
    // Has host rights in the meeting, whichever room I am in
    isOrganizer,
    // The controls of the hosts act on the main room only
    isHost: computed(() => role.value === 'HOST' && !breakout),
    canModerate: computed(() => isOrganizer.value && !breakout),
  }
})
