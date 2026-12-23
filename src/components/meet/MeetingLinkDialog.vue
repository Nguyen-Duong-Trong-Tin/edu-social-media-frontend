<template>
  <BaseDialog
    :open="!!code"
    title="Đây là đường liên kết đến cuộc họp của bạn"
    description="Hãy lưu lại để dùng sau. Bạn có thể dùng đường liên kết này nhiều lần."
    :width="440"
    @update:open="emit('close')"
  >
    <MeetingLinkField v-if="code" :code="code" class="p-1" />
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import MeetingLinkField from './MeetingLinkField.vue'

// Open while there is a code
defineProps<{ code: string | null }>()
const emit = defineEmits<{ close: [] }>()
</script>
