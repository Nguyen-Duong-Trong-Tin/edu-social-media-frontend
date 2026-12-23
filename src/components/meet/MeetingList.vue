<template>
  <ul v-if="meetings.length" class="flex flex-col gap-3">
    <MeetingListItem
      v-for="meeting in meetings"
      :key="meeting.id"
      :meeting="meeting"
      :is-host="meeting.hostId === currentUser?.id"
      :can-join="canJoin?.(meeting) ?? true"
      @join="router.push(`/meet/${meeting.code}`)"
      @show-recordings="recordedCode = meeting.code"
      @show-transcript="transcriptCode = meeting.code"
      @show-notes="notesCode = meeting.code"
      @edit="edit(meeting)"
      @delete="askToRemove(meeting)"
    />
  </ul>
  <EmptyState v-else text="Chưa có cuộc họp nào" />

  <ScheduleMeetingDialog v-model:open="isEditing" :meeting="edited" @saved="reload" />
  <MeetingRecordingsDialog :code="recordedCode" @close="recordedCode = null" />
  <MeetingTranscriptDialog :code="transcriptCode" @close="transcriptCode = null" />
  <MeetingNotesDialog :code="notesCode" can-generate @close="notesCode = null" />
  <ConfirmDialog v-model:open="isConfirming" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { deleteMeetingApi } from '@/apis/meetings'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useAuth } from '@/composables/useAuth'
import { useConfirmation } from '@/composables/useConfirmation'
import type { IMeeting } from '@/interfaces/meetings'
import { getMeetingErrorMessage } from '@/utils/meetingError'

import MeetingListItem from './MeetingListItem.vue'
import MeetingNotesDialog from './MeetingNotesDialog.vue'
import MeetingRecordingsDialog from './MeetingRecordingsDialog.vue'
import MeetingTranscriptDialog from './MeetingTranscriptDialog.vue'
import ScheduleMeetingDialog from './ScheduleMeetingDialog.vue'

// Meetings to join, which their host can also edit and delete
const props = defineProps<{
  meetings: IMeeting[]
  // Everything can be joined when missing
  canJoin?: (meeting: IMeeting) => boolean
  // After a meeting was edited or deleted
  reload: () => Promise<void>
}>()

const router = useRouter()
const { currentUser } = useAuth()
const isEditing = ref(false)
const edited = shallowRef<IMeeting | null>(null)
const recordedCode = ref<string | null>(null)
const transcriptCode = ref<string | null>(null)
const notesCode = ref<string | null>(null)
const { isOpen: isConfirming, confirmation, ask } = useConfirmation()

const edit = (meeting: IMeeting) => {
  edited.value = meeting
  isEditing.value = true
}

const remove = async (code: string) => {
  try {
    await deleteMeetingApi(code)
    toast.success('Đã xoá cuộc họp')
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Không xoá được cuộc họp'))
  }
  await props.reload()
}

const askToRemove = ({ code }: IMeeting) =>
  ask({
    title: 'Xoá cuộc họp này?',
    description: 'Đường liên kết sẽ không dùng được nữa.',
    confirmText: 'Xoá',
    dangerous: true,
    action: () => remove(code),
  })
</script>
