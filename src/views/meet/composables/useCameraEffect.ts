import type { LocalVideoTrack } from 'livekit-client'
import { ref, watch } from 'vue'
import type { Ref } from 'vue'
import { toast } from 'vue-sonner'

import { applyEffect, createEffectProcessor, supportsCameraEffects } from '../utils/cameraEffects'
import { useDeviceChoices } from './useDeviceChoices'
import type { DeviceChoices } from './useDeviceChoices'

export const EFFECT_ERROR = 'Không áp dụng được hiệu ứng nền'
export const EFFECTS_UNSUPPORTED = 'Trình duyệt này không hỗ trợ hiệu ứng nền'

// Null while it is not known yet
export const useEffectsSupport = () => {
  const isSupported = ref<boolean | null>(null)
  supportsCameraEffects()
    .catch(() => false)
    .then((result) => {
      isSupported.value = result
    })
  return isSupported
}

// Keeps the chosen effect on the camera. Returns whether a change is still going on
export const useCameraEffect = (track: Readonly<Ref<LocalVideoTrack | null>>) => {
  const choices = useDeviceChoices()
  const isApplying = ref(false)
  // One change at a time, in order
  let queue = Promise.resolve()

  watch(
    [track, () => choices.effect] as const,
    ([camera, effect], _, onCleanup) => {
      if (!camera) return

      let isOutdated = false
      onCleanup(() => {
        isOutdated = true
      })
      queue = queue.then(async () => {
        if (isOutdated) return
        isApplying.value = true
        try {
          await applyEffect(camera, effect)
        } catch (error) {
          // Closing the camera meanwhile fails too, but nobody is waiting for it
          if (!isOutdated) {
            console.error('Could not apply the camera effect', error)
            toast.error(EFFECT_ERROR, { id: 'camera-effect' })
          }
        }
        isApplying.value = false
      })
    },
    { immediate: true },
  )

  return isApplying
}

// Gets the chosen effect ready before entering. Null when that failed and the camera is off instead
export const prepareEffect = async (choices: DeviceChoices) => {
  try {
    return await createEffectProcessor(choices.effect)
  } catch {
    // Entering with the background in plain view is worse than without the camera
    toast.error(`${EFFECT_ERROR} nên máy ảnh đang tắt`)
    choices.cameraEnabled = false
    return null
  }
}
