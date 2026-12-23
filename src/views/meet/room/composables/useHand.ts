import { computed } from 'vue'

import { setHandApi } from '@/apis/meetings'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useMeetingUi } from './useMeetingUi'
import { useRaisedHands } from './useRaisedHands'
import { useRoom } from './useRoom'

// My raised hand
export const useHand = () => {
  const { localParticipant } = useRoom()
  const { code } = useMeetingUi()
  const raisedHands = useRaisedHands()
  const isRaised = computed(() => raisedHands.value.includes(localParticipant.identity))
  let isBusy = false

  const toggleHand = async () => {
    if (isBusy) return
    isBusy = true
    await tryMeetingAction(() => setHandApi(code, !isRaised.value), 'Không giơ tay được')
    isBusy = false
  }

  return { isRaised, toggleHand }
}
