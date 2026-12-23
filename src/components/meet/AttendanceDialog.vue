<template>
  <BaseDialog
    :open="!!session"
    :title="
      session
        ? `Điểm danh: ${session.meetingTitle}, ${dayjs(session.startedAt).format('DD/MM/YYYY')}`
        : 'Điểm danh'
    "
    :width="820"
    @update:open="emit('close')"
  >
    <AttendanceTable v-if="session" :code="session.meetingCode" :session-id="session.id" />
  </BaseDialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

import BaseDialog from '@/components/common/BaseDialog.vue'
import type { IMeetingSession } from '@/interfaces/meetings'

import AttendanceTable from './AttendanceTable.vue'

// Open while there is a session
defineProps<{ session: IMeetingSession | null }>()
const emit = defineEmits<{ close: [] }>()
</script>
