import { useTimeoutFn } from '@vueuse/core'
import { RoomEvent, Track } from 'livekit-client'
import { computed, reactive, watch } from 'vue'
import { toast } from 'vue-sonner'

import { createContext } from '@/utils/context'

import { EFFECT_ERROR } from '../../composables/useCameraEffect'
import { useDeviceChoices } from '../../composables/useDeviceChoices'
import { getDeviceErrorMessage } from '../../utils/deviceError'
import { useMyRole } from './useMyRole'
import { useIsCameraOn, useIsMicOn, useIsPresenting } from './useParticipant'
import { useRoom, useRoomEvent } from './useRoom'
import { useRoomState } from './useRoomState'

// Phones cannot
export const canPresent = !!navigator.mediaDevices?.getDisplayMedia

const LOCK_MESSAGES = {
  allowMicrophone: 'Người tổ chức đã tắt micrô của mọi người',
  allowCamera: 'Người tổ chức đã tắt máy ảnh của mọi người',
  allowScreenShare: 'Người tổ chức đã tắt tính năng chia sẻ màn hình',
}
type Lock = keyof typeof LOCK_MESSAGES

const FORCED_MUTE_DELAY_MS = 600

const getErrorName = (error: unknown) => (error instanceof Error ? error.name : 'Error')

// Turns my microphone, camera and screen sharing on and off, and tells when a host does it
export const [provideMediaControls, useMediaControls] = createContext('MediaControls', () => {
  const { localParticipant } = useRoom()
  const choices = useDeviceChoices()
  const roomState = useRoomState()
  const { isOrganizer } = useMyRole()

  const useLock = (name: Lock) =>
    computed(() => !roomState.value.settings[name] && !isOrganizer.value)

  // What a host has locked can still be turned off
  const mic = reactive({
    isOn: useIsMicOn(() => localParticipant),
    isLocked: useLock('allowMicrophone'),
  })
  const camera = reactive({
    isOn: useIsCameraOn(() => localParticipant),
    isLocked: useLock('allowCamera'),
  })
  const screen = reactive({
    isOn: useIsPresenting(() => localParticipant),
    isLocked: useLock('allowScreenShare'),
  })

  // Opening a device takes a while, and a second click meanwhile would undo the first
  let isBusy = false
  const toggle = async (
    device: { isOn: boolean; isLocked: boolean },
    setEnabled: (isEnabled: boolean) => Promise<void>,
  ) => {
    if (isBusy || (device.isLocked && !device.isOn)) return
    isBusy = true
    await setEnabled(!device.isOn)
    isBusy = false
  }

  // Tells my own muting from the one of a host
  let isTogglingMic = false

  const toggleMic = () =>
    toggle(mic, async (isEnabled) => {
      isTogglingMic = true
      try {
        await localParticipant.setMicrophoneEnabled(isEnabled)
        choices.micEnabled = isEnabled
      } catch (error) {
        toast.error(getDeviceErrorMessage(getErrorName(error), 'micrô'))
      }
      isTogglingMic = false
    })

  const toggleCamera = () =>
    toggle(camera, async (isEnabled) => {
      try {
        await localParticipant.setCameraEnabled(isEnabled)
        choices.cameraEnabled = isEnabled
      } catch (error) {
        // The browser's own errors are about the camera, the others about the effect
        const isEffectError = choices.effect.options && !(error instanceof DOMException)
        toast.error(
          isEffectError
            ? `${EFFECT_ERROR}, hãy chọn “Không dùng hiệu ứng” rồi bật lại`
            : getDeviceErrorMessage(getErrorName(error), 'máy ảnh'),
        )
      }
    })

  const toggleScreen = () =>
    toggle(screen, async (isEnabled) => {
      try {
        await localParticipant.setScreenShareEnabled(isEnabled, {
          audio: true,
          selfBrowserSurface: 'exclude',
        })
      } catch (error) {
        // Closing the browser's own dialog is not a failure
        if (getErrorName(error) !== 'NotAllowedError') toast.error('Không trình bày được màn hình')
      }
    })

  watch(
    () => roomState.value.settings,
    (settings, old) => {
      if (isOrganizer.value) return
      for (const name of Object.keys(LOCK_MESSAGES) as Lock[]) {
        if (old[name] && !settings[name]) toast.info(LOCK_MESSAGES[name], { id: name })
      }
    },
  )

  // The settings of the room arrive separately, and locking everyone has its own message
  const { start: tellMutedSoon } = useTimeoutFn(
    () => {
      if (!mic.isLocked) toast.info('Người tổ chức đã tắt tiếng của bạn')
    },
    FORCED_MUTE_DELAY_MS,
    { immediate: false },
  )
  useRoomEvent(RoomEvent.TrackMuted, ({ source }, { isLocal }) => {
    if (isLocal && source === Track.Source.Microphone && !isTogglingMic) tellMutedSoon()
  })

  return { mic, camera, screen, toggleMic, toggleCamera, toggleScreen }
})
