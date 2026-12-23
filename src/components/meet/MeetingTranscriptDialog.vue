<template>
  <BaseDialog :open="!!code" title="Bản chép lời" :width="720" @update:open="emit('close')">
    <template v-if="code">
      <MeetingTranscript v-if="sessionId" :code="code" :session-id="sessionId" />
      <SessionPicker
        v-else
        v-slot="{ sessionId: pickedId }"
        :code="code"
        :can-pick="({ hasTranscript }) => hasTranscript"
        empty-text="Chưa có bản chép lời nào"
      >
        <MeetingTranscript :key="pickedId" :code="code" :session-id="pickedId" />
      </SessionPicker>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import MeetingTranscript from './MeetingTranscript.vue'
import SessionPicker from './SessionPicker.vue'

defineProps<{
  // Open while there is one
  code: string | null
  // The user chooses one when missing, which only hosts can
  sessionId?: number
}>()
const emit = defineEmits<{ close: [] }>()
</script>
