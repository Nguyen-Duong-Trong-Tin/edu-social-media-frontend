import { computed, ref, watch } from 'vue'
import { toast } from 'vue-sonner'

import { startRecordingApi, stopRecordingApi } from '@/apis/meetings'
import { createContext } from '@/utils/context'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useMeetingUi } from './useMeetingUi'
import { useRoomState } from './useRoomState'

export const [provideRecording, useRecording] = createContext('Recording', () => {
  const { code } = useMeetingUi()
  const roomState = useRoomState()
  const isRecording = computed(() => roomState.value.recording.active)
  const recordingId = computed(() => roomState.value.recording.recordingId)

  // A request to start or stop is on its way
  const isBusy = ref(false)
  // The room learns about the recording before the request that started it is answered
  const isStarting = ref(false)
  const acceptedId = ref<number | null>(null)

  const start = async () => {
    isBusy.value = true
    isStarting.value = true
    await tryMeetingAction(async () => {
      acceptedId.value = (await startRecordingApi(code)).data.id
    }, 'Không bắt đầu ghi được')
    isStarting.value = false
    isBusy.value = false
  }

  const stop = async () => {
    isBusy.value = true
    await tryMeetingAction(() => stopRecordingApi(code), 'Không dừng ghi được')
    isBusy.value = false
  }

  watch(isRecording, (active) => {
    if (active) return
    toast.info('Đã dừng ghi. Bản ghi sẽ sẵn sàng sau ít phút', { id: 'recording-stopped' })
  })

  return {
    isRecording,
    recordingId,
    isBusy,
    start,
    stop,
    // Everyone but the person who started it is asked for consent
    mustAsk: computed(
      () =>
        isRecording.value &&
        recordingId.value !== null &&
        recordingId.value !== acceptedId.value &&
        !isStarting.value,
    ),
    accept: () => {
      acceptedId.value = recordingId.value
    },
  }
})
