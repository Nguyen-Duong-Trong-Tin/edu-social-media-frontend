<template>
  <EmptyState v-if="error" :text="error" :icon="Info" />
  <LoadingSpinner v-else-if="!segments" class="py-10" />
  <EmptyState v-else-if="!segments.length" text="Chưa có bản chép lời nào" />
  <div v-else class="flex flex-col gap-3">
    <LoadingButton
      variant="outline"
      class="self-end px-3"
      :loading="isExporting"
      @click="exportFile"
    >
      <template #icon><Download /></template>
      Tải file .txt
    </LoadingButton>
    <ul class="flex flex-col gap-3">
      <li v-for="{ id, fullName, text, spokenAt } in segments" :key="id">
        <span class="font-semibold">{{ fullName }}</span>
        <span class="ml-2 text-xs text-slate-500">{{ dayjs(spokenAt).format('HH:mm:ss') }}</span>
        <p class="[overflow-wrap:anywhere]">{{ text }}</p>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { Download, Info } from '@lucide/vue'
import dayjs from 'dayjs'
import { ref, shallowRef } from 'vue'
import { toast } from 'vue-sonner'

import { exportTranscriptApi, getTranscriptApi } from '@/apis/meetings'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { ITranscriptSegment } from '@/interfaces/meetings'
import { downloadFile } from '@/utils/file'
import { getMeetingErrorCode, getMeetingErrorMessage } from '@/utils/meetingError'

const props = defineProps<{ code: string; sessionId: number }>()

const segments = shallowRef<ITranscriptSegment[] | null>(null)
const error = ref('')
const isExporting = ref(false)

getTranscriptApi(props.code, props.sessionId)
  .then(({ data }) => {
    segments.value = data
  })
  .catch((reason: unknown) => {
    error.value =
      getMeetingErrorCode(reason) === 'ACCESS_DENIED'
        ? 'Chỉ người đã tham dự mới xem được bản chép lời'
        : getMeetingErrorMessage(reason, 'Không tải được bản chép lời')
  })

const exportFile = async () => {
  isExporting.value = true
  try {
    downloadFile(await exportTranscriptApi(props.code, props.sessionId))
  } catch {
    toast.error('Không tải xuống được bản chép lời')
  } finally {
    isExporting.value = false
  }
}
</script>
