<template>
  <div
    class="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap gap-2 *:pointer-events-auto"
  >
    <div
      v-for="{ text, notice, icon } in badges"
      :key="text"
      role="status"
      :aria-label="notice"
      :title="notice"
      class="flex items-center gap-1.5 rounded-md bg-background/85 px-2 py-1 text-xs font-medium"
    >
      <component :is="icon" v-if="icon" :size="13" aria-hidden="true" />
      <span v-else class="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ea4335]" />
      {{ text }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { FileText, Sparkles } from '@lucide/vue'
import { computed, watch } from 'vue'
import type { Component } from 'vue'
import { toast } from 'vue-sonner'

import { NOTES_PRIVACY_NOTICE } from '@/utils/meetingNotes'

import { useCaptions } from '../composables/useCaptions'
import { useRecording } from '../composables/useRecording'
import { useRoomState } from '../composables/useRoomState'

// What is being kept of this meeting. Everyone sees it
const { isRecording } = useRecording()
const { isTranscribing } = useCaptions()
const roomState = useRoomState()
const isTakingNotes = computed(() => roomState.value.notes.active)

const badges = computed(() => {
  const list: { text: string; notice: string; icon?: Component }[] = []
  if (isRecording.value) {
    list.push({ text: 'REC', notice: 'Cuộc họp này đang được ghi lại' })
  }
  if (isTranscribing.value) {
    list.push({
      text: 'Đang chép lời',
      notice: 'Lời nói trong cuộc họp đang được lưu lại',
      icon: FileText,
    })
  }
  if (isTakingNotes.value) {
    list.push({ text: 'Đang ghi chú bằng AI', notice: NOTES_PRIVACY_NOTICE, icon: Sparkles })
  }
  return list
})

watch(
  isTakingNotes,
  (active) => {
    if (!active) return
    toast.info(`Đang ghi chú bằng AI. ${NOTES_PRIVACY_NOTICE}`, { id: 'notes', duration: 8000 })
  },
  { immediate: true },
)
</script>
