<template>
  <ListSection
    title="Các buổi đã họp"
    :is-empty="!sessions.length"
    empty-text="Chưa có buổi họp nào"
    :is-loading="isLoading"
    :has-failed="hasFailed"
    :has-more="hasMore"
    @retry="reload"
    @load-more="loadMore"
  >
    <div
      v-if="sessions.length"
      class="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="pl-5">Ngày</TableHead>
            <TableHead>Giờ</TableHead>
            <TableHead>Thời lượng</TableHead>
            <TableHead class="text-right">Số người</TableHead>
            <TableHead class="pl-6">Tên cuộc họp</TableHead>
            <TableHead class="pr-5"><span class="sr-only">Xem lại</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="session in sessions" :key="session.id">
            <TableCell class="pl-5">{{ dayjs(session.startedAt).format('DD/MM/YYYY') }}</TableCell>
            <TableCell>
              {{ dayjs(session.startedAt).format('HH:mm') }} –
              {{ session.endedAt ? dayjs(session.endedAt).format('HH:mm') : 'đang họp' }}
            </TableCell>
            <TableCell>{{ formatDuration(session.durationSeconds) }}</TableCell>
            <TableCell class="text-right">{{ session.participantCount }}</TableCell>
            <TableCell
              class="min-w-48 !whitespace-normal pl-6 font-semibold [overflow-wrap:anywhere]"
            >
              {{ session.meetingTitle }}
            </TableCell>
            <TableCell class="pr-5">
              <div class="flex justify-end gap-2">
                <Button
                  v-for="{ label, run } in getActions(session)"
                  :key="label"
                  variant="outline"
                  size="sm"
                  @click="run"
                >
                  {{ label }}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <AttendanceDialog :session="sessionIn('attendance')" @close="opened = null" />
    <MeetingRecordingsDialog
      :code="sessionIn('recordings')?.meetingCode ?? null"
      :session-id="sessionIn('recordings')?.id"
      @close="opened = null"
    />
    <MeetingTranscriptDialog
      :code="sessionIn('transcript')?.meetingCode ?? null"
      :session-id="sessionIn('transcript')?.id"
      @close="opened = null"
    />
    <MeetingNotesDialog
      :code="sessionIn('notes')?.meetingCode ?? null"
      :session-id="sessionIn('notes')?.id"
      :can-generate="isManager"
      @close="opened = null"
    />
  </ListSection>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { shallowRef } from 'vue'

import { exportPollsApi, findGroupSessionsApi } from '@/apis/meetings'
import ListSection from '@/components/common/ListSection.vue'
import AttendanceDialog from '@/components/meet/AttendanceDialog.vue'
import MeetingNotesDialog from '@/components/meet/MeetingNotesDialog.vue'
import MeetingRecordingsDialog from '@/components/meet/MeetingRecordingsDialog.vue'
import MeetingTranscriptDialog from '@/components/meet/MeetingTranscriptDialog.vue'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePagedList } from '@/composables/usePagedList'
import { usePageReturn } from '@/composables/usePageReturn'
import type { IMeetingSession } from '@/interfaces/meetings'
import { formatDuration } from '@/utils/duration'
import { downloadFile } from '@/utils/file'
import { tryMeetingAction } from '@/utils/meetingAction'

type DialogName = 'attendance' | 'recordings' | 'transcript' | 'notes'

const PAGE_SIZE = 10

// What the group has held so far, newest first, with everything kept of it
const props = defineProps<{ groupId: number; isManager: boolean }>()

const loadPage = async (page: number, size: number) =>
  (await findGroupSessionsApi(props.groupId, { page, size })).data

const {
  items: sessions,
  isLoading,
  hasFailed,
  hasMore,
  reload,
  loadMore,
  prepend,
} = usePagedList({ load: loadPage, keyOf: ({ id }) => id, size: PAGE_SIZE })

// Only the newest ones can have changed, so the list keeps its length
usePageReturn(async () => {
  const newest = await loadPage(0, PAGE_SIZE).then(
    ({ items }) => items,
    () => [],
  )
  newest.reverse().forEach(prepend)
})

const opened = shallowRef<{ name: DialogName; session: IMeetingSession } | null>(null)
const sessionIn = (name: DialogName) => (opened.value?.name === name ? opened.value.session : null)

const exportPolls = ({ meetingCode, id }: IMeetingSession) =>
  tryMeetingAction(
    async () => downloadFile(await exportPollsApi(meetingCode, id)),
    'Không tải được kết quả bình chọn',
  )

const getActions = (session: IMeetingSession) => {
  const open = (name: DialogName) => () => {
    opened.value = { name, session }
  }
  const { recordingCount, hasTranscript, hasNotes, endedAt, pollCount } = session
  return [
    { label: 'Bản ghi', isShown: recordingCount > 0, run: open('recordings') },
    { label: 'Bản chép lời', isShown: hasTranscript, run: open('transcript') },
    {
      label: 'Ghi chú AI',
      isShown: hasNotes || (props.isManager && !!endedAt),
      run: open('notes'),
    },
    {
      label: 'Kết quả bình chọn',
      isShown: props.isManager && pollCount > 0,
      run: () => exportPolls(session),
    },
    { label: 'Điểm danh', isShown: props.isManager, run: open('attendance') },
  ].filter(({ isShown }) => isShown)
}
</script>
