<template>
  <video ref="video" muted playsinline class="h-full w-full -scale-x-100 object-cover"></video>
</template>

<script setup lang="ts">
import type { LocalVideoTrack } from 'livekit-client'
import { useTemplateRef, watch } from 'vue'

// My own camera, mirrored
const props = defineProps<{ track: LocalVideoTrack }>()

const video = useTemplateRef('video')

watch(
  [video, () => props.track] as const,
  ([element, track], _, onCleanup) => {
    if (!element) return
    track.attach(element)
    onCleanup(() => track.detach(element))
  },
  { flush: 'post' },
)
</script>
