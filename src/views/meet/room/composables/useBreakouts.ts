import { ConnectionState } from 'livekit-client'
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { toast } from 'vue-sonner'

import { closeBreakoutsApi, getBreakoutsApi, openBreakoutsApi } from '@/apis/meetings'
import { useAuth } from '@/composables/useAuth'
import { useMeetingEvent, useReconnect } from '@/composables/useRealtime'
import type { IBreakoutRoom, IBreakoutTarget } from '@/interfaces/meetings'
import type { IMeetingEventData } from '@/interfaces/realtime'
import { createContext } from '@/utils/context'
import { playChime } from '@/utils/sound'
import { dismissToast, replaceToast } from '@/utils/toast'

import type { SwitchRoom } from '../../utils/breakouts'
import { useCountdown } from './useCountdown'
import { useMeetingUi } from './useMeetingUi'
import { useMyRole } from './useMyRole'
import { useRoom } from './useRoom'

const JOIN_AFTER_MS = 10_000
const RETURN_AFTER_MS = 30_000

// Takes people to their breakout room and back
export const [provideBreakouts, useBreakouts] = createContext(
  'Breakouts',
  (switchRoom: SwitchRoom) => {
    const room = useRoom()
    const { currentUser } = useAuth()
    const { code, breakout, isGuest } = useMeetingUi()
    const { isOrganizer } = useMyRole()

    // Open breakout rooms of the meeting
    const rooms = shallowRef<IBreakoutRoom[]>([])
    // The one I am about to be taken to
    const pending = shallowRef<IBreakoutTarget | null>(null)
    const joinAt = ref<number | null>(null)
    const returnAt = ref<number | null>(null)
    const joinIn = useCountdown(() => joinAt.value)
    // Seconds until I am taken back to the main room
    const returnIn = useCountdown(() => returnAt.value)
    const isSwitching = ref(false)

    const startReturning = () => {
      // The event and the list may both tell it
      returnAt.value ??= Date.now() + RETURN_AFTER_MS
    }

    const load = async () => {
      if (isGuest) return
      try {
        rooms.value = (await getBreakoutsApi(code)).data
        if (rooms.value.some(({ id, closing }) => closing && id === breakout?.id)) startReturning()
      } catch {
        // The next event or connection loads them again
      }
    }
    load()
    useReconnect(load)

    const enter = async (target: IBreakoutTarget | null) => {
      pending.value = null
      joinAt.value = null
      isSwitching.value = true
      const { isMicrophoneEnabled, isCameraEnabled } = room.localParticipant
      const isDone = await switchRoom(
        target,
        // Before it is connected the devices are off, whatever the user chose
        room.state === ConnectionState.Connected
          ? { mic: isMicrophoneEnabled, camera: isCameraEnabled }
          : undefined,
      )
      if (!isDone) isSwitching.value = false
    }

    watch(joinIn, (seconds) => {
      if (seconds === 0 && pending.value) enter(pending.value)
    })
    watch(returnIn, (seconds) => {
      if (seconds === 0) enter(null)
    })

    const helpToasts = new Set<string>()
    // They lead from this room to another one
    onScopeDispose(() => helpToasts.forEach(dismissToast))

    const showHelpRequest = (request: IMeetingEventData['BREAKOUT_HELP_REQUESTED']) => {
      const { breakoutId: id, breakoutName: name, userId, fullName } = request
      const endsAt = rooms.value.find((open) => open.id === id)?.endsAt ?? null
      const key = `breakout-help-${userId}`
      helpToasts.add(key)
      toast.info(`${fullName} ở ${name} cần trợ giúp`, {
        id: replaceToast(key),
        duration: Infinity,
        closeButton: true,
        action:
          id === breakout?.id
            ? undefined
            : { label: 'Tham gia phòng đó', onClick: () => enter({ id, name, endsAt }) },
      })
    }

    useMeetingEvent(
      ['BREAKOUT_ASSIGNED', 'BREAKOUT_CLOSED', 'BREAKOUT_HELP_REQUESTED'],
      ({ type, meetingCode, data }) => {
        if (meetingCode !== code) return

        if (type === 'BREAKOUT_ASSIGNED') {
          pending.value = { id: data.breakoutId, name: data.name, endsAt: data.endsAt }
          joinAt.value = Date.now() + JOIN_AFTER_MS
          playChime('knock')
          load()
        } else if (type === 'BREAKOUT_CLOSED') {
          pending.value = null
          joinAt.value = null
          if (breakout) startReturning()
          load()
        } else if (isOrganizer.value) {
          playChime('knock')
          showHelpRequest(data)
        }
      },
    )

    return {
      rooms,
      // The one I am assigned to, unless it is closing or I am in it already
      mine: computed(() =>
        rooms.value.find(
          ({ id, closing, members }) =>
            !closing &&
            id !== breakout?.id &&
            members.some(({ userId }) => userId === currentUser.value?.id),
        ),
      ),
      pending,
      joinIn,
      returnIn,
      isSwitching,
      enter,
      load,
      open: async (newRooms: { name: string; userIds: number[] }[], minutes: number | null) => {
        rooms.value = (await openBreakoutsApi(code, newRooms, minutes)).data
      },
      closeAll: async () => {
        await closeBreakoutsApi(code)
        await load()
      },
    }
  },
)
