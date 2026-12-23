import { onScopeDispose, watch } from 'vue'
import { toast } from 'vue-sonner'

import { dismissToast, replaceToast } from '@/utils/toast'

import { useJoinRequests } from './useJoinRequests'
import { useMeetingUi } from './useMeetingUi'

const KEY = 'join-requests'

// Tells the hosts that somebody is waiting while the list of people is closed. Once in the room
export const useJoinRequestNotice = () => {
  const { requests, approve } = useJoinRequests()
  const { panel } = useMeetingUi()

  watch(
    [requests, () => panel.value === 'people'] as const,
    ([[first, ...others], isListOpen]) => {
      if (!first || isListOpen) {
        dismissToast(KEY)
        return
      }
      const name = first.guestRequestId !== null ? `${first.fullName} (Khách)` : first.fullName
      toast.info(
        others.length
          ? `${others.length + 1} người muốn tham gia`
          : `${name} muốn tham gia cuộc gọi này`,
        {
          id: replaceToast(KEY),
          duration: Infinity,
          cancel: {
            label: 'Xem',
            onClick: () => {
              panel.value = 'people'
            },
          },
          action: others.length ? undefined : { label: 'Cho phép', onClick: () => approve(first) },
        },
      )
    },
    { immediate: true },
  )
  onScopeDispose(() => dismissToast(KEY))
}
