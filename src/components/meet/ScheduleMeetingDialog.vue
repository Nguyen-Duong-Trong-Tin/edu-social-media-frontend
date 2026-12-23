<template>
  <BaseDialog
    v-model:open="isOpen"
    :title="meeting ? 'Sửa cuộc họp' : 'Lên lịch cuộc họp'"
    keep-on-outside-click
  >
    <ScheduleMeetingForm
      :default-group-id="defaultGroupId"
      :meeting="meeting"
      @cancel="isOpen = false"
      @done="onDone"
    />
  </BaseDialog>
  <MeetingLinkDialog :code="savedCode" @close="savedCode = null" />
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

import BaseDialog from '@/components/common/BaseDialog.vue'
import type { IMeeting } from '@/interfaces/meetings'

import MeetingLinkDialog from './MeetingLinkDialog.vue'
import ScheduleMeetingForm from './ScheduleMeetingForm.vue'

// Keep it there while closed: it shows the link of the meeting after saving
defineProps<{
  // Group preselected for a new meeting
  defaultGroupId?: number
  // The meeting to edit; without it a new one is created
  meeting?: IMeeting | null
}>()
const isOpen = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [meeting: IMeeting] }>()

const savedCode = ref<string | null>(null)

const onDone = async (meeting: IMeeting) => {
  emit('saved', meeting)
  isOpen.value = false
  // Two dialogs at once would fight over the focus
  await nextTick()
  savedCode.value = meeting.code
}
</script>
