<template>
  <div class="flex flex-col gap-5 px-5 pb-5 text-sm">
    <p class="text-foreground/80">
      Khi cuộc họp kết thúc, AI viết tóm tắt, các ý chính, quyết định và việc cần làm, rồi gửi cho
      người tổ chức. Bản chép lời cũng được bật để có nội dung.
    </p>
    <p v-if="roomState.notes.active" role="status" class="rounded-xl bg-muted p-4">
      Đang ghi chú bằng AI. Ghi chú sẽ có sau khi cuộc họp kết thúc.
    </p>
    <LoadingButton v-else-if="canModerate" size="lg" :loading="isBusy" @click="enable">
      Bật ghi chú
    </LoadingButton>
    <p v-else class="text-muted-foreground">Chỉ người tổ chức mới bật được ghi chú AI.</p>
    <p class="text-xs text-muted-foreground">{{ NOTES_PRIVACY_NOTICE }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { enableNotesApi } from '@/apis/meetings'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { tryMeetingAction } from '@/utils/meetingAction'
import { NOTES_PRIVACY_NOTICE } from '@/utils/meetingNotes'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import { useRoomState } from '../composables/useRoomState'

const { code } = useMeetingUi()
const { canModerate } = useMyRole()
const roomState = useRoomState()
const isBusy = ref(false)

const enable = async () => {
  isBusy.value = true
  await tryMeetingAction(() => enableNotesApi(code), 'Không bật được ghi chú AI')
  isBusy.value = false
}
</script>
