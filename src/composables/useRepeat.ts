import { watch } from 'vue'

// Runs the callback again and again while the condition holds, the first time after `ms`
export const useRepeat = (isActive: () => boolean, callback: () => void, ms: number) => {
  watch(
    isActive,
    (active, _, onCleanup) => {
      if (!active) return
      const interval = window.setInterval(callback, ms)
      onCleanup(() => window.clearInterval(interval))
    },
    { immediate: true },
  )
}
