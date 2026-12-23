<template>
  <video
    ref="video"
    muted
    playsinline
    class="h-full w-full"
    :class="[
      source === Track.Source.ScreenShare ? 'bg-black object-contain' : 'object-cover',
      { '-scale-x-100': participant.isLocal && source === Track.Source.Camera },
    ]"
  ></video>
</template>

<script setup lang="ts">
import { Track } from 'livekit-client'
import type { Participant } from 'livekit-client'
import { useTemplateRef, watch } from 'vue'

import { useTrackValue } from '../composables/useParticipant'

// The camera or the screen of a participant. My own camera is mirrored
const props = defineProps<{ participant: Participant; source: Track.Source }>()

const video = useTemplateRef('video')
const track = useTrackValue(
  () => props.participant,
  (participant) => participant.getTrackPublication(props.source)?.track,
)

watch(
  [video, track] as const,
  ([element, current], _, onCleanup) => {
    if (!element || !current) return
    current.attach(element)
    onCleanup(() => current.detach(element))
  },
  { flush: 'post' },
)
</script>
