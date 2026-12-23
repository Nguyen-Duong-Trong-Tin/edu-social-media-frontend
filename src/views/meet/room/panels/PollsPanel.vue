<template>
  <div class="flex flex-col gap-4 px-4 pb-5">
    <template v-if="canModerate">
      <PollForm v-if="isCreating" @done="isCreating = false" />
      <div v-else class="flex flex-wrap gap-2">
        <Button @click="isCreating = true">
          <Plus />
          Tạo bình chọn
        </Button>
        <LoadingButton
          v-if="polls.length"
          variant="outline"
          :loading="isExporting"
          @click="exportResults"
        >
          <template #icon><Download /></template>
          Xuất CSV
        </LoadingButton>
      </div>
    </template>
    <p v-if="!polls.length && !isCreating" class="text-sm text-muted-foreground">
      Chưa có bình chọn nào.
    </p>
    <PollCard v-for="poll in newestFirst" :key="poll.id" :poll="poll" />
  </div>
</template>

<script setup lang="ts">
import { Download, Plus } from '@lucide/vue'
import { computed, ref } from 'vue'

import { exportPollsApi } from '@/apis/meetings'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { Button } from '@/components/ui/button'
import { downloadFile } from '@/utils/file'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useActivities } from '../composables/useActivities'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import PollCard from './PollCard.vue'
import PollForm from './PollForm.vue'

const { code, join } = useMeetingUi()
const { canModerate } = useMyRole()
const { polls } = useActivities()
const newestFirst = computed(() => [...polls.value].reverse())
const isCreating = ref(false)
const isExporting = ref(false)

const exportResults = async () => {
  isExporting.value = true
  await tryMeetingAction(
    async () => downloadFile(await exportPollsApi(code, join.sessionId)),
    'Không tải được kết quả bình chọn',
  )
  isExporting.value = false
}
</script>
