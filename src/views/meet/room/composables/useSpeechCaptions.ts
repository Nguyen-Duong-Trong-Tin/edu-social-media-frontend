import { onScopeDispose, watch } from 'vue'

import { SpeechListener } from '../../utils/speechRecognition'
import type { ISpeechSegment } from '../../utils/speechRecognition'

interface ISpeechCaptionsOptions {
  isEnabled: () => boolean
  getLang: () => string
  onSegment: (segment: ISpeechSegment) => void
  onRefused: () => void
}

// Turns what I say into text while it is enabled
export const useSpeechCaptions = ({
  isEnabled,
  getLang,
  onSegment,
  onRefused,
}: ISpeechCaptionsOptions) => {
  let listener: SpeechListener | null = null

  watch(
    [isEnabled, getLang],
    ([enabled, lang], _, onCleanup) => {
      if (!enabled) return
      // Only one can listen at a time, and the last one may still be finishing
      listener?.dispose()
      const current = new SpeechListener({ lang, onSegment, onRefused })
      listener = current
      onCleanup(() => current.stop())
    },
    { immediate: true },
  )
  onScopeDispose(() => listener?.dispose())
}
