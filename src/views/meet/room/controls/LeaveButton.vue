<template>
  <HangUpButton v-if="actions.length === 1" @click="leave" />
  <ActionMenu v-else :actions="actions" side="top">
    <HangUpButton />
  </ActionMenu>
  <ConfirmDialog
    v-model:open="isEnding"
    title="Kết thúc cuộc gọi cho mọi người?"
    description="Mọi người sẽ bị ngắt khỏi cuộc họp."
    confirm-text="Kết thúc"
    dangerous
    :action="end"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { endMeetingApi } from '@/apis/meetings'
import ActionMenu from '@/components/common/ActionMenu.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import type { IMenuAction } from '@/interfaces/ui'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useBreakouts } from '../composables/useBreakouts'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import { useRoom } from '../composables/useRoom'
import HangUpButton from './HangUpButton.vue'

const room = useRoom()
const { code, breakout } = useMeetingUi()
const { canModerate } = useMyRole()
const { enter } = useBreakouts()
const isEnding = ref(false)

const leave = () => room.disconnect()

const actions = computed(() => {
  const list: IMenuAction[] = [{ label: 'Rời cuộc gọi', onSelect: leave }]
  if (breakout) list.unshift({ label: 'Quay lại phòng chính', onSelect: () => enter(null) })
  if (canModerate.value) {
    list.push({
      label: 'Kết thúc cuộc gọi cho mọi người',
      isDangerous: true,
      onSelect: () => {
        isEnding.value = true
      },
    })
  }
  return list
})

const end = () => tryMeetingAction(() => endMeetingApi(code), 'Không kết thúc được cuộc họp')
</script>
