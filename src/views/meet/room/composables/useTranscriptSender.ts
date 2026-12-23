import axios from 'axios'
import { watch } from 'vue'

import { sendTranscriptSegmentsApi } from '@/apis/meetings'

import type { ISpeechSegment } from '../../utils/speechRecognition'

const SEND_MS = 5000
// Limits of the backend
const MAX_SEGMENTS = 20
const MAX_LENGTH = 1000
// What is kept while the connection is down
const MAX_WAITING = 200

const canRetry = (error: unknown) => {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined
  return !status || status === 429 || status >= 500
}

// Returns the function that adds what I said to the transcript. It is sent a few times a minute
export const useTranscriptSender = (code: string, isActive: () => boolean) => {
  let waiting: ISpeechSegment[] = []
  let isSending = false
  let hasInterval = false

  const flush = async () => {
    if (isSending) return
    isSending = true
    while (waiting.length) {
      const batch = waiting.slice(0, MAX_SEGMENTS)
      waiting = waiting.slice(MAX_SEGMENTS)
      try {
        await sendTranscriptSegmentsApi(
          code,
          batch.map(({ text, lang, spokenAt }) => ({
            text: text.slice(0, MAX_LENGTH),
            lang,
            spokenAt,
          })),
        )
      } catch (error) {
        if (canRetry(error)) waiting = [...batch, ...waiting].slice(-MAX_WAITING)
        break
      }
    }
    isSending = false
  }

  watch(
    isActive,
    (active, _, onCleanup) => {
      if (!active) return
      const interval = window.setInterval(flush, SEND_MS)
      hasInterval = true
      onCleanup(() => {
        hasInterval = false
        window.clearInterval(interval)
        flush()
      })
    },
    { immediate: true },
  )

  return (segment: ISpeechSegment) => {
    waiting.push(segment)
    // The last words can come after the end. The backend still takes them for a few seconds
    if (!hasInterval) flush()
  }
}
