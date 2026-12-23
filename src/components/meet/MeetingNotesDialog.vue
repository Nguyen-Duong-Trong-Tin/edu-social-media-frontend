<template>
  <BaseDialog :open="!!code" title="Ghi chú AI" :width="720" @update:open="emit('close')">
    <template v-if="code">
      <MeetingNotes
        v-if="sessionId"
        :code="code"
        :session-id="sessionId"
        :can-generate="canGenerate"
      />
      <SessionPicker
        v-else
        v-slot="{ sessionId: pickedId }"
        :code="code"
        :can-pick="({ endedAt }) => !!endedAt"
        empty-text="Chưa có buổi họp nào kết thúc"
      >
        <MeetingNotes
          :key="pickedId"
          :code="code"
          :session-id="pickedId"
          :can-generate="canGenerate"
        />
      </SessionPicker>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import MeetingNotes from './MeetingNotes.vue'
import SessionPicker from './SessionPicker.vue'

defineProps<{
  // Open while there is one
  code: string | null
  // The user chooses one when missing, which only hosts can
  sessionId?: number
  // The user has host rights: they can have the notes made (again)
  canGenerate: boolean
}>()
const emit = defineEmits<{ close: [] }>()
</script>
