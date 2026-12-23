<template>
  <div class="flex items-center gap-3 rounded-xl bg-muted p-4">
    <span class="h-3 w-3 animate-pulse rounded-full bg-[#ea4335]" />
    <span class="flex-1">Đang ghi</span>
    <span v-if="startedAt" role="timer" class="tabular-nums">
      {{ formatClock(dayjs(now).diff(startedAt, 'second')) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { useNow } from '@vueuse/core'
import dayjs from 'dayjs'
import { ref, watch } from 'vue'

import { getMeetingRecordingsApi } from '@/apis/meetings'
import { formatClock } from '@/utils/duration'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useRecording } from '../composables/useRecording'

const { code, join } = useMeetingUi()
const { recordingId } = useRecording()
const now = useNow({ interval: 1000 })
const startedAt = ref<string | null>(null)

// The state of the room does not tell since when
watch(
  recordingId,
  async (id) => {
    // Only the time is missing when this fails
    const recordings = await getMeetingRecordingsApi(code, join.sessionId).then(
      ({ data }) => data,
      () => [],
    )
    const current = recordings.find((recording) => recording.id === id)
    if (current) startedAt.value = current.startedAt ?? current.createdAt
  },
  { immediate: true },
)
</script>
