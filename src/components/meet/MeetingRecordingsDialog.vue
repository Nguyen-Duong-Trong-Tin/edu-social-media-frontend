<template>
  <BaseDialog :open="!!code" title="Bản ghi cuộc họp" :width="760" @update:open="emit('close')">
    <RecordingList v-if="code" :code="code" :session-id="sessionId" />
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import RecordingList from './RecordingList.vue'

defineProps<{
  // Open while there is one
  code: string | null
  // All sessions of the meeting when missing
  sessionId?: number
}>()
const emit = defineEmits<{ close: [] }>()
</script>
