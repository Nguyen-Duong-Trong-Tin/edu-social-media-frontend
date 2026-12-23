<template>
  <EmptyState v-if="error" :text="error" :icon="Info" />
  <LoadingSpinner v-else-if="notes === undefined" class="py-10" />
  <div v-else-if="isWaiting" role="status" class="flex flex-col items-center gap-3 py-10">
    <LoaderCircle class="animate-spin text-blue-600" :size="28" aria-hidden="true" />
    {{
      notes?.status === 'PENDING'
        ? 'Ghi chú sẽ được tạo ngay sau khi cuộc họp kết thúc…'
        : 'AI đang viết ghi chú…'
    }}
  </div>
  <div v-else class="flex flex-col gap-3">
    <p
      v-if="notes?.status === 'FAILED'"
      role="alert"
      class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ notes.error ?? 'Không tạo được ghi chú' }}
    </p>
    <template v-if="notes?.contentMarkdown">
      <NotesMarkdown :content="notes.contentMarkdown" />
      <p class="text-xs text-slate-500">
        Do AI ({{ notes.model }}) tạo từ
        {{ notes.source === 'AUDIO' ? 'bản ghi âm' : 'bản chép lời' }} lúc
        {{ dayjs(notes.updatedAt).format('HH:mm DD/MM/YYYY') }}, có thể có sai sót.
      </p>
    </template>
    <EmptyState v-if="!notes" text="Buổi họp này chưa có ghi chú" />
    <div v-if="canGenerate" class="flex flex-wrap items-center justify-between gap-3">
      <span class="text-xs text-slate-500">{{ NOTES_PRIVACY_NOTICE }}</span>
      <LoadingButton variant="outline" class="px-3" :loading="isStarting" @click="generate">
        <template #icon><RotateCw /></template>
        {{ notes ? 'Tạo lại' : 'Tạo ghi chú' }}
      </LoadingButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Info, LoaderCircle, RotateCw } from '@lucide/vue'
import { useIntervalFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { computed, defineAsyncComponent, ref, shallowRef, watch } from 'vue'
import { toast } from 'vue-sonner'

import { generateNotesApi, getNotesApi } from '@/apis/meetings'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { IMeetingNotes } from '@/interfaces/meetings'
import { getMeetingErrorCode, getMeetingErrorMessage } from '@/utils/meetingError'
import { NOTES_PRIVACY_NOTICE } from '@/utils/meetingNotes'

const props = defineProps<{ code: string; sessionId: number; canGenerate: boolean }>()

const NotesMarkdown = defineAsyncComponent(() => import('./NotesMarkdown.vue'))

const POLL_MS = 3000

// Undefined until loaded, null when nobody asked for notes
const notes = shallowRef<IMeetingNotes | null>()
const error = ref('')
const isStarting = ref(false)
const isWaiting = computed(
  () => notes.value?.status === 'PENDING' || notes.value?.status === 'PROCESSING',
)

const load = async () => {
  notes.value = (await getNotesApi(props.code, props.sessionId)).data
}

load().catch((reason: unknown) => {
  error.value =
    getMeetingErrorCode(reason) === 'ACCESS_DENIED'
      ? 'Chỉ người đã tham dự mới xem được ghi chú'
      : getMeetingErrorMessage(reason, 'Không tải được ghi chú')
})

// A failed one is made up for by the next
const { pause, resume } = useIntervalFn(() => load().catch(() => undefined), POLL_MS, {
  immediate: false,
})
watch(isWaiting, (waiting) => (waiting ? resume() : pause()))

const generate = async () => {
  isStarting.value = true
  try {
    notes.value = (await generateNotesApi(props.code, props.sessionId)).data
  } catch (reason) {
    toast.error(getMeetingErrorMessage(reason, 'Không tạo được ghi chú'))
  } finally {
    isStarting.value = false
  }
}
</script>
