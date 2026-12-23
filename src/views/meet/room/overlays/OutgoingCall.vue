<template>
  <div
    v-if="status !== 'CLOSED'"
    role="dialog"
    aria-label="Cuộc gọi đi"
    class="absolute left-1/2 top-1/2 z-30 flex w-80 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 rounded-2xl bg-popover p-6 text-center shadow-2xl"
  >
    <Button
      v-if="!isCalling"
      variant="ghost"
      size="icon-sm"
      class="absolute right-2 top-2 rounded-full"
      aria-label="Đóng"
      @click="status = 'CLOSED'"
    >
      <X />
    </Button>
    <ul class="flex max-h-60 flex-wrap justify-center gap-4 overflow-y-auto">
      <li
        v-for="{ id, fullName, avatar } in callees"
        :key="id"
        class="flex w-20 flex-col items-center gap-1.5"
      >
        <UserAvatar
          :user-id="id"
          :name="fullName"
          :avatar="avatar"
          :size="56"
          :class="{ 'animate-pulse': isCalling }"
        />
        <span class="w-full truncate text-xs">{{ fullName }}</span>
      </li>
    </ul>
    <div role="status" class="text-lg">{{ TEXTS[status] }}</div>
    <button
      v-if="isCalling"
      type="button"
      class="rounded-full bg-[#ea4335] px-5 py-2 text-sm font-medium text-white hover:bg-[#d93025]"
      @click="cancel"
    >
      Huỷ
    </button>
    <div v-else class="flex gap-3">
      <Button class="rounded-full px-4" @click="call">Gọi lại</Button>
      <Button variant="outline" class="rounded-full px-4" @click="room.disconnect()">Rời</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { RoomEvent } from 'livekit-client'
import { computed, onUnmounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'

import { cancelRingApi, ringUsersApi } from '@/apis/meetings'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import { useMeetingEvent } from '@/composables/useRealtime'
import type { ICallee } from '@/interfaces/meetings'
import { tryMeetingAction } from '@/utils/meetingAction'
import { startRingtone } from '@/utils/sound'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useParticipants } from '../composables/useParticipants'
import { useRoom, useRoomEvent } from '../composables/useRoom'

// As long as the backend lets it ring
const RING_MS = 45_000

const TEXTS = {
  CONNECTING: 'Đang gọi…',
  CALLING: 'Đang gọi…',
  DECLINED: 'Cuộc gọi bị từ chối',
  UNANSWERED: 'Không có ai trả lời',
  CLOSED: '',
}

// Calls people when the room opens, and shows it until one of them comes
const props = defineProps<{ callees: ICallee[] }>()

const room = useRoom()
const { code } = useMeetingUi()
const participants = useParticipants()

const status = ref<keyof typeof TEXTS>(props.callees.length ? 'CONNECTING' : 'CLOSED')
const isCalling = computed(() => ['CONNECTING', 'CALLING'].includes(status.value))
const declinedIds = new Set<number>()
// Some of the phones may be ringing, even after one person has answered
let isRinging = false

const giveUp = () => {
  isRinging = false
  if (status.value === 'CALLING') status.value = 'UNANSWERED'
}
const { start: giveUpLater, stop: stopWaiting } = useTimeoutFn(giveUp, RING_MS, {
  immediate: false,
})

const call = async () => {
  stopWaiting()
  declinedIds.clear()
  isRinging = true
  status.value = 'CALLING'
  const ids = props.callees.map(({ id }) => id)
  const isDone = await tryMeetingAction(() => ringUsersApi(code, ids), 'Không gọi được')
  if (!isDone) giveUp()
  else if (isRinging) giveUpLater()
}
useRoomEvent(RoomEvent.Connected, () => {
  if (status.value === 'CONNECTING') call()
})

const stopRinging = () => {
  if (!isRinging) return
  isRinging = false
  // It ends by itself when this fails
  cancelRingApi(code).catch(() => undefined)
}
const cancel = () => {
  status.value = 'CLOSED'
  stopRinging()
}
// The caller has left: nobody should answer to an empty room
onUnmounted(stopRinging)

// Stays closed when the one who answered leaves again
watch(participants, (people) => {
  const isAnswered = props.callees.some(({ id }) =>
    people.some(({ identity }) => identity === `user-${id}`),
  )
  if (isAnswered) status.value = 'CLOSED'
})

watch(status, (current, _, onCleanup) => {
  if (current === 'CALLING') onCleanup(startRingtone('outgoing'))
})

useMeetingEvent('RING_DECLINED', ({ meetingCode, data: { userId, fullName } }) => {
  if (meetingCode !== code) return
  toast.info(`${fullName} đã từ chối cuộc gọi`, { id: `ring-declined-${userId}` })
  declinedIds.add(userId)
  const isDeclined = props.callees.every(({ id }) => declinedIds.has(id))
  if (isDeclined && status.value === 'CALLING') status.value = 'DECLINED'
})
</script>
