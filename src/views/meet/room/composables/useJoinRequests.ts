import { shallowRef, watch } from 'vue'

import {
  approveAllJoinRequestsApi,
  approveGuestApi,
  approveJoinRequestApi,
  denyGuestApi,
  denyJoinRequestApi,
  getGuestRequestsApi,
  getJoinRequestsApi,
} from '@/apis/meetings'
import { useMeetingEvent, useReconnect } from '@/composables/useRealtime'
import { createContext } from '@/utils/context'
import { tryMeetingAction } from '@/utils/meetingAction'
import { playChime } from '@/utils/sound'

import { useMeetingUi } from './useMeetingUi'
import { useMyRole } from './useMyRole'

// Either a user or a guest, the id of the other is null
interface IPersonIds {
  userId: number | null
  guestRequestId: number | null
}

export interface IWaitingPerson extends IPersonIds {
  fullName: string
  avatar: string | null
}

const isSame = (a: IPersonIds, b: IPersonIds) =>
  a.userId === b.userId && a.guestRequestId === b.guestRequestId

const loadWaiting = async (code: string): Promise<IWaitingPerson[]> => {
  const [users, guests] = await Promise.all([getJoinRequestsApi(code), getGuestRequestsApi(code)])
  return [
    ...users.data.map(({ userId, fullName, avatar }) => ({
      userId,
      guestRequestId: null,
      fullName,
      avatar,
    })),
    ...guests.data.map(({ id, displayName }) => ({
      userId: null,
      guestRequestId: id,
      fullName: displayName,
      avatar: null,
    })),
  ]
}

export const [provideJoinRequests, useJoinRequests] = createContext('JoinRequests', () => {
  const { code } = useMeetingUi()
  const { isOrganizer } = useMyRole()
  // People waiting to enter. Always empty for those who cannot let them in
  const requests = shallowRef<IWaitingPerson[]>([])

  const load = async () => {
    if (!isOrganizer.value) {
      requests.value = []
      return
    }
    try {
      requests.value = await loadWaiting(code)
    } catch {
      // The next event or reconnection loads them again
    }
  }
  watch(isOrganizer, load, { immediate: true })
  useReconnect(load)

  const without = (ids: IPersonIds) => requests.value.filter((request) => !isSame(request, ids))

  useMeetingEvent(
    ['JOIN_REQUEST_CREATED', 'JOIN_REQUEST_CANCELED', 'JOIN_REQUEST_RESOLVED'],
    ({ type, meetingCode, data }) => {
      if (meetingCode !== code || !isOrganizer.value) return

      if (type !== 'JOIN_REQUEST_CREATED') {
        requests.value = without(data)
        return
      }
      const { userId, guestRequestId, fullName, avatar } = data
      requests.value = [...without(data), { userId, guestRequestId, fullName, avatar }]
      playChime('knock')
    },
  )

  const run = async (action: () => Promise<unknown>) => {
    await tryMeetingAction(action, 'Không xử lý được yêu cầu tham gia')
    // Another host may have answered some of them at the same time
    await load()
  }

  return {
    requests,
    approve: ({ userId, guestRequestId }: IWaitingPerson) =>
      run(() =>
        guestRequestId !== null
          ? approveGuestApi(code, guestRequestId)
          : approveJoinRequestApi(code, userId ?? 0),
      ),
    deny: ({ userId, guestRequestId }: IWaitingPerson) =>
      run(() =>
        guestRequestId !== null
          ? denyGuestApi(code, guestRequestId)
          : denyJoinRequestApi(code, userId ?? 0),
      ),
    approveAll: () =>
      run(() =>
        Promise.all([
          approveAllJoinRequestsApi(code),
          ...requests.value.flatMap(({ guestRequestId }) =>
            guestRequestId !== null ? [approveGuestApi(code, guestRequestId)] : [],
          ),
        ]),
      ),
  }
})
