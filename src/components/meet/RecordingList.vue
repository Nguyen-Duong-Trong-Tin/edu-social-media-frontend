<template>
  <!-- A failed refresh keeps the list that is already there -->
  <template v-if="!recordings">
    <EmptyState v-if="error" :text="error" :icon="Info" />
    <LoadingSpinner v-else class="py-10" />
  </template>
  <EmptyState v-else-if="!recordings.length" text="Chưa có bản ghi nào" />
  <ul v-else class="flex flex-col gap-3">
    <li
      v-for="{ recording, time } in rows"
      :key="recording.id"
      class="rounded-xl border border-slate-200 p-4"
    >
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1 basis-52">
          <div class="flex items-center gap-2 font-semibold">
            {{ time }}
            <span
              class="rounded px-1.5 py-0.5 text-xs font-medium"
              :class="STATUSES[recording.status].class"
            >
              {{ STATUSES[recording.status].label }}
            </span>
          </div>
          <div class="mt-1 text-sm text-slate-500">
            {{
              [
                recording.durationSeconds !== null && formatClock(recording.durationSeconds),
                recording.sizeBytes !== null && formatSize(recording.sizeBytes),
                recording.startedByName,
              ]
                .filter(Boolean)
                .join(' · ')
            }}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <template v-if="recording.status === 'READY'">
            <Button
              variant="outline"
              class="px-3"
              :aria-label="`${playingId === recording.id ? 'Đóng' : 'Xem'} bản ghi ${time}`"
              @click="playingId = playingId === recording.id ? null : recording.id"
            >
              <CirclePlay /> {{ playingId === recording.id ? 'Đóng' : 'Xem' }}
            </Button>
            <Button
              variant="outline"
              class="px-3"
              :aria-label="`Tải xuống bản ghi ${time}`"
              @click="download(recording.id)"
            >
              <Download /> Tải xuống
            </Button>
          </template>
          <Button
            v-if="canDelete && !isProcessing(recording)"
            variant="outline"
            class="border-red-200 px-3 text-red-600 hover:bg-red-50 hover:text-red-600"
            :aria-label="`Xoá bản ghi ${time}`"
            @click="askToRemove(recording.id)"
          >
            <Trash2 /> Xoá
          </Button>
        </div>
      </div>
      <RecordingPlayer v-if="playingId === recording.id" :id="recording.id" />
    </li>
  </ul>
  <ConfirmDialog v-model:open="isConfirming" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { CirclePlay, Download, Info, Trash2 } from '@lucide/vue'
import { useIntervalFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { computed, ref, shallowRef, watch } from 'vue'
import { toast } from 'vue-sonner'

import {
  deleteRecordingApi,
  getMeetingApi,
  getMeetingRecordingsApi,
  getRecordingPlaybackUrlApi,
} from '@/apis/meetings'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { Button } from '@/components/ui/button'
import { useConfirmation } from '@/composables/useConfirmation'
import type { IMeetingRecording, MeetingRecordingStatus } from '@/interfaces/meetings'
import { formatClock } from '@/utils/duration'
import { hasHostRights } from '@/utils/meetingAccess'
import { getMeetingErrorMessage } from '@/utils/meetingError'

import RecordingPlayer from './RecordingPlayer.vue'

const props = defineProps<{ code: string; sessionId?: number }>()

const POLL_MS = 10_000

const PROCESSING = { label: 'Đang xử lý', class: 'bg-blue-50 text-blue-700' }
const STATUSES: Record<MeetingRecordingStatus, { label: string; class: string }> = {
  STARTING: PROCESSING,
  RECORDING: PROCESSING,
  READY: { label: 'Sẵn sàng', class: 'bg-green-50 text-green-700' },
  FAILED: { label: 'Lỗi', class: 'bg-red-50 text-red-700' },
}

const isProcessing = ({ status }: IMeetingRecording) =>
  status === 'STARTING' || status === 'RECORDING'

const formatSize = (bytes: number) =>
  `${(bytes / 1024 / 1024).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`

const recordings = shallowRef<IMeetingRecording[] | null>(null)
const error = ref('')
const canDelete = ref(false)
const playingId = ref<number | null>(null)
const { isOpen: isConfirming, confirmation, ask } = useConfirmation()

const rows = computed(() =>
  (recordings.value ?? []).map((recording) => ({
    recording,
    time: dayjs(recording.startedAt ?? recording.createdAt).format('HH:mm DD/MM/YYYY'),
  })),
)

const load = async () => {
  try {
    recordings.value = (await getMeetingRecordingsApi(props.code, props.sessionId)).data
    error.value = ''
  } catch (reason) {
    error.value = getMeetingErrorMessage(reason, 'Không tải được bản ghi')
  }
}

load()
getMeetingApi(props.code)
  .then(({ data }) => {
    canDelete.value = hasHostRights(data.myRole)
  })
  // Only the delete buttons are missing then
  .catch(() => undefined)

const { pause, resume } = useIntervalFn(load, POLL_MS, { immediate: false })
watch(
  () => recordings.value?.some(isProcessing) ?? false,
  (mustPoll) => (mustPoll ? resume() : pause()),
)

const download = async (id: number) => {
  try {
    const { data } = await getRecordingPlaybackUrlApi(id, true)
    // The storage answers with an attachment, so this page stays open
    window.location.assign(data.url)
  } catch (reason) {
    toast.error(getMeetingErrorMessage(reason, 'Không tải xuống được'))
  }
}

const remove = async (id: number) => {
  try {
    await deleteRecordingApi(id)
    if (playingId.value === id) playingId.value = null
    toast.success('Đã xoá bản ghi')
  } catch (reason) {
    toast.error(getMeetingErrorMessage(reason, 'Không xoá được bản ghi'))
  }
  await load()
}

const askToRemove = (id: number) =>
  ask({
    title: 'Xoá bản ghi này?',
    description: 'Bạn sẽ không thể khôi phục lại.',
    confirmText: 'Xoá',
    dangerous: true,
    action: () => remove(id),
  })
</script>
