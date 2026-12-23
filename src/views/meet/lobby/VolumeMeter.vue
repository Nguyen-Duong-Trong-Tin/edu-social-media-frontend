<template>
  <div class="flex items-center gap-3 text-slate-500">
    <component :is="track ? Mic : MicOff" :size="18" aria-hidden="true" />
    <div
      role="meter"
      aria-label="Âm lượng micrô"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(volume * 100)"
      class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200"
    >
      <div
        class="h-full rounded-full bg-blue-600 transition-[width] duration-75"
        :style="{ width: `${Math.min(100, volume * 160)}%` }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Mic, MicOff } from '@lucide/vue'
import { createAudioAnalyser } from 'livekit-client'
import type { LocalAudioTrack } from 'livekit-client'
import { ref, watch } from 'vue'

const UPDATE_MS = 1000 / 30

const props = defineProps<{ track: LocalAudioTrack | null }>()

const volume = ref(0)

watch(
  () => props.track,
  (track, _, onCleanup) => {
    if (!track) return
    const { calculateVolume, cleanup } = createAudioAnalyser(track, {
      fftSize: 32,
      smoothingTimeConstant: 0,
    })
    const interval = window.setInterval(() => {
      volume.value = calculateVolume()
    }, UPDATE_MS)
    onCleanup(() => {
      window.clearInterval(interval)
      volume.value = 0
      cleanup()
    })
  },
  { immediate: true },
)
</script>
