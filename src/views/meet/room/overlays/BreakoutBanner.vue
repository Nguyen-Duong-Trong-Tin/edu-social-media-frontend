<template>
  <section
    v-if="breakout || mine"
    aria-label="Phòng nhóm nhỏ"
    class="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-popover py-1.5 pl-4 pr-1.5 text-sm shadow-lg"
  >
    <span class="mr-1">{{ text }}</span>
    <LoadingButton
      v-if="breakout && !isOrganizer && returnIn === null"
      variant="outline"
      class="rounded-full px-4"
      :loading="isAsking"
      @click="askForHelp"
    >
      Yêu cầu trợ giúp
    </LoadingButton>
    <LoadingButton
      class="rounded-full px-4"
      :loading="isSwitching"
      @click="enter(breakout ? null : (mine ?? null))"
    >
      {{ breakout ? 'Quay lại phòng chính' : `Tham gia ${mine?.name}` }}
    </LoadingButton>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

import { askBreakoutHelpApi } from '@/apis/meetings'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { tryMeetingAction } from '@/utils/meetingAction'

import { formatSeconds, getEndTime } from '../../utils/breakouts'
import { useBreakouts } from '../composables/useBreakouts'
import { useCountdown } from '../composables/useCountdown'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'

// Which breakout room I am in, or which one is waiting for me
const { code, breakout } = useMeetingUi()
const { isOrganizer } = useMyRole()
const { mine, returnIn, isSwitching, enter } = useBreakouts()
const secondsLeft = useCountdown(() => breakout && getEndTime(breakout))

const text = computed(() => {
  if (!breakout) return `Nhóm của bạn đang ở ${mine.value?.name}`
  if (returnIn.value !== null) {
    return `Phòng nhóm nhỏ sắp đóng · quay lại sau ${returnIn.value} giây`
  }
  if (secondsLeft.value === null) return breakout.name
  return `${breakout.name} · còn ${formatSeconds(secondsLeft.value)}`
})

const isAsking = ref(false)
const askForHelp = async () => {
  isAsking.value = true
  const isSent = await tryMeetingAction(() => askBreakoutHelpApi(code), 'Không gửi được yêu cầu')
  if (isSent) toast.success('Đã báo cho người tổ chức', { id: 'breakout-help' })
  isAsking.value = false
}
</script>
