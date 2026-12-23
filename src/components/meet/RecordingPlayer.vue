<template>
  <div
    v-if="error"
    role="alert"
    class="mt-4 flex flex-col items-center gap-3 rounded-lg bg-slate-100 p-6"
  >
    {{ error }}
    <Button variant="outline" class="px-3" @click="loadUrl">Thử lại</Button>
  </div>
  <LoadingSpinner v-else-if="!url" class="mt-4" />
  <video
    v-else
    ref="video"
    :src="url"
    controls
    autoplay
    playsinline
    aria-label="Bản ghi cuộc họp"
    class="mt-4 aspect-video w-full rounded-lg bg-black"
    @loadedmetadata="resume"
    @error="onError"
  />
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

import { getRecordingPlaybackUrlApi } from '@/apis/meetings'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { Button } from '@/components/ui/button'
import { getMeetingErrorMessage } from '@/utils/meetingError'

// Links expire after a while: a new one is fetched when that stops the video
const props = defineProps<{ id: number }>()

// An error this soon after getting the link does not come from its expiry
const FRESH_LINK_MS = 10_000

const video = useTemplateRef('video')
const url = ref('')
const error = ref('')
let loadedAt = 0
let resumeAt = 0

const loadUrl = async () => {
  error.value = ''
  try {
    const { data } = await getRecordingPlaybackUrlApi(props.id)
    loadedAt = Date.now()
    url.value = data.url
  } catch (reason) {
    error.value = getMeetingErrorMessage(reason, 'Không mở được bản ghi')
  }
}
loadUrl()

const resume = () => {
  if (video.value) video.value.currentTime = resumeAt
}

const onError = () => {
  resumeAt = video.value?.currentTime ?? 0
  if (Date.now() - loadedAt > FRESH_LINK_MS) loadUrl()
  else error.value = 'Không phát được bản ghi'
}
</script>
