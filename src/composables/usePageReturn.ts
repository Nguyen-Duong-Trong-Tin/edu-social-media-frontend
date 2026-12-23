import { useEventListener } from '@vueuse/core'

// Runs when the user comes back to this browser tab
export const usePageReturn = (callback: () => void) => {
  useEventListener(document, 'visibilitychange', () => {
    if (document.visibilityState === 'visible') callback()
  })
}
