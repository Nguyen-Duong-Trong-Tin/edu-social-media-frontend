<template>
  <div v-if="rooms.length" class="flex flex-col gap-3 px-5 pb-5 text-sm">
    <p role="status" class="text-muted-foreground">{{ status }}</p>
    <ul class="flex flex-col gap-2">
      <li
        v-for="room in rooms"
        :key="room.id"
        class="flex items-center gap-3 rounded-xl bg-muted p-3"
      >
        <div class="min-w-0 flex-1">
          <div class="truncate font-medium">{{ room.name }} ({{ room.members.length }})</div>
          <div class="text-xs text-muted-foreground">
            {{ room.members.map(({ fullName }) => fullName).join(', ') || 'Chưa có ai' }}
          </div>
        </div>
        <span v-if="room.id === breakout?.id" class="text-xs">Bạn đang ở đây</span>
        <Button
          v-else
          variant="outline"
          size="sm"
          :aria-label="`Tham gia ${room.name}`"
          :disabled="isClosing || isSwitching"
          @click="enter(room)"
        >
          Tham gia
        </Button>
      </li>
    </ul>
    <Button variant="destructive" :disabled="isClosing" @click="isAsking = true">
      Đóng tất cả các phòng
    </Button>
    <ConfirmDialog
      v-model:open="isAsking"
      title="Đóng tất cả các phòng?"
      description="Mọi người có 30 giây để quay lại phòng chính."
      confirm-text="Đóng"
      dangerous
      :action="() => tryMeetingAction(closeAll, 'Không đóng được các phòng')"
    />
  </div>
  <BreakoutSetup v-else-if="!breakout" />
</template>

<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core'
import { computed, ref } from 'vue'

import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { tryMeetingAction } from '@/utils/meetingAction'

import { formatSeconds, getEndTime } from '../../utils/breakouts'
import { useBreakouts } from '../composables/useBreakouts'
import { useCountdown } from '../composables/useCountdown'
import { useMeetingUi } from '../composables/useMeetingUi'
import BreakoutSetup from './BreakoutSetup.vue'

const REFRESH_MS = 10_000

const { breakout } = useMeetingUi()
const { rooms, isSwitching, enter, load, closeAll } = useBreakouts()
const isAsking = ref(false)
const isClosing = computed(() => rooms.value.some(({ closing }) => closing))
const secondsLeft = useCountdown(() => (rooms.value[0] ? getEndTime(rooms.value[0]) : null))

const status = computed(() => {
  if (isClosing.value) return 'Đang đóng, mọi người sắp quay lại phòng chính'
  if (secondsLeft.value === null) return 'Các phòng mở đến khi bạn đóng'
  return `Tự đóng sau ${formatSeconds(secondsLeft.value)}`
})

// Another host may open them, and nothing tells when they are gone
useIntervalFn(load, REFRESH_MS, { immediateCallback: true })
</script>
