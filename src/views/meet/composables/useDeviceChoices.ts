import { loadUserChoices, saveUserChoices } from '@livekit/components-core'
import { computed, reactive, ref, shallowRef, toRef, watch } from 'vue'

import { createContext } from '@/utils/context'

import { readSavedEffect, saveEffect } from '../utils/cameraEffects'

const SPEAKER_KEY = 'edumeet-speaker'
const AUDIO_KEY = 'edumeet-audio'

export interface IAudioProcessing {
  noiseSuppression: boolean
  echoCancellation: boolean
}

const readAudio = (): IAudioProcessing => {
  const defaults = { noiseSuppression: true, echoCancellation: true }
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(AUDIO_KEY) ?? '') }
  } catch {
    return defaults
  }
}

// Not every browser lets a page choose the speaker
export const canChooseSpeaker = 'setSinkId' in HTMLMediaElement.prototype

// Microphone, camera and speaker of the user, remembered in this browser. Assigning saves
export const [provideDeviceChoices, useDeviceChoices] = createContext('DeviceChoices', () => {
  const saved = reactive(loadUserChoices())
  watch(saved, () => saveUserChoices({ ...saved }))

  const speakerId = ref(localStorage.getItem(SPEAKER_KEY) ?? 'default')
  watch(speakerId, (id) => localStorage.setItem(SPEAKER_KEY, id))

  const effect = shallowRef(readSavedEffect())
  watch(effect, saveEffect)

  const audio = shallowRef(readAudio())
  watch(audio, (value) => localStorage.setItem(AUDIO_KEY, JSON.stringify(value)))

  // Meetings with "mute on entry" start muted without changing the saved choice
  const isMutedOnEntry = ref(false)

  return reactive({
    isMutedOnEntry,
    micEnabled: computed({
      get: () => saved.audioEnabled && !isMutedOnEntry.value,
      set: (isEnabled) => {
        isMutedOnEntry.value = false
        saved.audioEnabled = isEnabled
      },
    }),
    micId: toRef(saved, 'audioDeviceId'),
    cameraEnabled: toRef(saved, 'videoEnabled'),
    cameraId: toRef(saved, 'videoDeviceId'),
    speakerId,
    // Effect on the picture of the camera
    effect,
    // Filters of the microphone
    audio,
  })
})

export type DeviceChoices = ReturnType<typeof useDeviceChoices>
