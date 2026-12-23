import { createLocalAudioTrack, createLocalVideoTrack, VideoPresets } from 'livekit-client'
import type { LocalAudioTrack, LocalVideoTrack } from 'livekit-client'
import { shallowRef, watch } from 'vue'

// Opens a device while it is enabled and closes it afterwards. The microphone and the camera are
// separate, so one of them failing leaves the other alone
const usePreviewTrack = <T extends LocalAudioTrack | LocalVideoTrack>(
  createTrack: (deviceId: string) => Promise<T>,
  isEnabled: () => boolean,
  getDeviceId: () => string,
) => {
  const track = shallowRef<T | null>(null)
  // Name of the error, see getDeviceErrorMessage
  const errorName = shallowRef<string | null>(null)

  watch(
    [isEnabled, getDeviceId],
    async ([enabled, deviceId], _, onCleanup) => {
      if (!enabled) return

      let isClosed = false
      onCleanup(() => {
        isClosed = true
        track.value?.stop()
        track.value = null
        errorName.value = null
      })

      try {
        const opened = await createTrack(deviceId)
        if (isClosed) opened.stop()
        else track.value = opened
      } catch (error) {
        if (!isClosed) errorName.value = error instanceof Error ? error.name : 'Error'
      }
    },
    { immediate: true },
  )

  return { track, errorName }
}

export const useMicPreview = (isEnabled: () => boolean, getDeviceId: () => string) =>
  usePreviewTrack((deviceId) => createLocalAudioTrack({ deviceId }), isEnabled, getDeviceId)

export const useCameraPreview = (isEnabled: () => boolean, getDeviceId: () => string) =>
  usePreviewTrack(
    (deviceId) => createLocalVideoTrack({ deviceId, resolution: VideoPresets.h720.resolution }),
    isEnabled,
    getDeviceId,
  )
