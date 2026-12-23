import type { AudioCaptureOptions } from 'livekit-client'

import type { IAudioProcessing } from '../composables/useDeviceChoices'

export const getAudioCaptureOptions = ({
  noiseSuppression,
  echoCancellation,
}: IAudioProcessing): AudioCaptureOptions => ({
  noiseSuppression,
  echoCancellation,
  // A stronger noise filter that LiveKit turns on by default
  voiceIsolation: noiseSuppression,
})
