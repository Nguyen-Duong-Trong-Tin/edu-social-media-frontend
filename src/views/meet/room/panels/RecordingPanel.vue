<template>
  <div class="flex flex-col gap-5 px-5 pb-5 text-sm">
    <p class="text-foreground/80">
      Bản ghi gồm người đang nói và nội dung trình bày. Mọi người trong cuộc gọi sẽ được thông báo.
    </p>
    <RecordingTimer v-if="isRecording" />
    <p v-if="!canModerate" class="text-muted-foreground">
      Chỉ người tổ chức mới ghi lại được cuộc họp.
    </p>
    <LoadingButton
      v-else
      size="lg"
      :variant="isRecording ? 'destructive' : 'default'"
      :loading="isBusy"
      @click="ask(isRecording ? STOP : START)"
    >
      {{ isRecording ? 'Dừng ghi' : 'Bắt đầu ghi' }}
    </LoadingButton>
    <ConfirmDialog v-model:open="isOpen" v-bind="confirmation" />
  </div>
</template>

<script setup lang="ts">
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { useConfirmation } from '@/composables/useConfirmation'

import { useMyRole } from '../composables/useMyRole'
import { useRecording } from '../composables/useRecording'
import RecordingTimer from './RecordingTimer.vue'

const { canModerate } = useMyRole()
const { isRecording, isBusy, start, stop } = useRecording()
const { isOpen, confirmation, ask } = useConfirmation()

const START = {
  title: 'Bắt đầu ghi?',
  description: 'Hãy đảm bảo mọi người đồng ý được ghi hình.',
  confirmText: 'Bắt đầu',
  action: start,
}
const STOP = {
  title: 'Dừng ghi cuộc họp?',
  confirmText: 'Dừng ghi',
  dangerous: true,
  action: stop,
}
</script>
