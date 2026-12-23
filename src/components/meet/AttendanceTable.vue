<template>
  <LoadingSpinner v-if="isLoading" class="py-10" />
  <EmptyState v-else-if="error" :text="error" :icon="Info" />
  <div v-else class="flex flex-col gap-3">
    <LoadingButton
      variant="outline"
      class="self-end px-3"
      :loading="isExporting"
      @click="exportFile"
    >
      <template #icon><Download /></template>
      Xuất CSV
    </LoadingButton>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Họ tên</TableHead>
          <TableHead>Vào lúc</TableHead>
          <TableHead>Rời lúc</TableHead>
          <TableHead class="text-right">Tổng thời gian (phút)</TableHead>
          <TableHead class="text-right">Số lần vào</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="row in rows" :key="row.userId">
          <TableCell>
            <div class="flex items-center gap-3">
              <UserAvatar :user-id="row.userId" :name="row.fullName" :avatar="row.avatar" />
              <div class="min-w-0">
                <div class="font-medium">{{ row.fullName }}</div>
                <div class="text-xs text-slate-500">{{ row.email }}</div>
              </div>
            </div>
          </TableCell>
          <TableCell>{{ formatTime(row.firstJoinedAt) }}</TableCell>
          <TableCell>{{ formatTime(row.lastLeftAt) }}</TableCell>
          <TableCell class="text-right">
            {{ (row.totalSeconds / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) }}
          </TableCell>
          <TableCell class="text-right">{{ row.joinCount }}</TableCell>
        </TableRow>
        <TableRow v-if="!rows.length">
          <TableCell colspan="5"><EmptyState text="Chưa có ai tham gia" /></TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { Download, Info } from '@lucide/vue'
import dayjs from 'dayjs'
import { ref, shallowRef } from 'vue'
import { toast } from 'vue-sonner'

import { exportAttendanceApi, getAttendanceApi } from '@/apis/meetings'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { IMeetingAttendance } from '@/interfaces/meetings'
import { downloadFile } from '@/utils/file'
import { getMeetingErrorMessage } from '@/utils/meetingError'

const props = defineProps<{ code: string; sessionId: number }>()

const rows = shallowRef<IMeetingAttendance[]>([])
const isLoading = ref(true)
const error = ref('')
const isExporting = ref(false)

const formatTime = (time: string | null) =>
  time ? dayjs(time).format('HH:mm:ss') : 'Đang trong phòng'

getAttendanceApi(props.code, props.sessionId)
  .then(({ data }) => {
    rows.value = data
  })
  .catch((reason: unknown) => {
    error.value = getMeetingErrorMessage(reason, 'Không tải được điểm danh')
  })
  .finally(() => {
    isLoading.value = false
  })

const exportFile = async () => {
  isExporting.value = true
  try {
    downloadFile(await exportAttendanceApi(props.code, props.sessionId))
  } catch {
    toast.error('Không xuất được file điểm danh')
  } finally {
    isExporting.value = false
  }
}
</script>
