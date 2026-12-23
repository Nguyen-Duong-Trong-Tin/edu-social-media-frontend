import { computed, ref, watch } from 'vue'

// Whole seconds left until the given epoch milliseconds, never below 0. Null without a time
export const useCountdown = (getUntil: () => number | null) => {
  const now = ref(Date.now())

  watch(
    getUntil,
    (until, _, onCleanup) => {
      if (until === null) return
      const tick = () => {
        now.value = Date.now()
      }
      tick()
      const interval = window.setInterval(tick, 250)
      onCleanup(() => window.clearInterval(interval))
    },
    { immediate: true },
  )

  return computed(() => {
    const until = getUntil()
    return until === null ? null : Math.max(0, Math.ceil((until - now.value) / 1000))
  })
}
