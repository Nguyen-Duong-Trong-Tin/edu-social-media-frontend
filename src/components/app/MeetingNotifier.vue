<template>
  <DialogRoot :open="!!ring">
    <DialogPortal>
      <!-- Above every other dialog -->
      <DialogOverlay class="fixed inset-0 z-[100] bg-slate-950/50" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-[100] w-[calc(100%-2rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-8 font-hanken text-slate-800 shadow-xl outline-none"
        @escape-key-down.prevent
        @interact-outside.prevent
      >
        <div v-if="ring" class="flex flex-col items-center gap-2 text-center">
          <UserAvatar
            :user-id="ring.data.callerId"
            :name="ring.data.callerName"
            :avatar="ring.data.callerAvatar"
            :size="88"
            class="mb-2 animate-pulse"
          />
          <DialogTitle class="text-lg font-bold [overflow-wrap:anywhere]">
            {{ ring.data.callerName }} đang gọi bạn
          </DialogTitle>
          <DialogDescription class="text-slate-500 [overflow-wrap:anywhere]">
            {{ ring.data.title }}
          </DialogDescription>
          <div class="mt-5 flex gap-10">
            <button
              v-for="{ label, color, icon, run } in answers"
              :key="label"
              type="button"
              class="flex flex-col items-center gap-2 rounded-xl text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              @click="run"
            >
              <span
                class="flex h-14 w-14 items-center justify-center rounded-full text-white transition-opacity hover:opacity-90"
                :class="color"
              >
                <component :is="icon" :size="24" aria-hidden="true" />
              </span>
              {{ label }}
            </button>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { Phone, PhoneOff } from '@lucide/vue'
import dayjs from 'dayjs'
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { declineRingApi } from '@/apis/meetings'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { useAuth } from '@/composables/useAuth'
import { useMeetingEvent } from '@/composables/useRealtime'
import type { MeetingEvent } from '@/interfaces/realtime'
import { startRingtone } from '@/utils/sound'
import { dismissToast, replaceToast } from '@/utils/toast'

// Shows calls, invitations and other meeting news on every page. Once, in App.vue
const RING_MS = 30_000
const TOAST_MS = 10_000

const route = useRoute()
const router = useRouter()
const { currentUser } = useAuth()

const ring = shallowRef<MeetingEvent<'RING'> | null>(null)

watch(ring, (current, _, onCleanup) => {
  if (!current) return
  const stopRingtone = startRingtone('incoming')
  const timeout = window.setTimeout(() => {
    ring.value = null
  }, RING_MS)
  onCleanup(() => {
    stopRingtone()
    window.clearTimeout(timeout)
  })
})

// Nobody is left to answer after logging out
watch(currentUser, (user) => {
  if (!user) ring.value = null
})

const decline = () => {
  if (!ring.value) return
  // The call ends by itself when this fails
  declineRingApi(ring.value.meetingCode).catch(() => undefined)
  ring.value = null
}

const answer = () => {
  if (!ring.value) return
  router.push(`/meet/${ring.value.meetingCode}?autojoin=1`)
  ring.value = null
}

const answers = [
  { label: 'Từ chối', color: 'bg-red-500', icon: PhoneOff, run: decline },
  { label: 'Trả lời', color: 'bg-blue-600', icon: Phone, run: answer },
]

const notify = (
  { type, meetingCode }: MeetingEvent,
  message: string,
  label: string,
  path: string,
) =>
  toast.info(message, {
    id: replaceToast(`${type}-${meetingCode}`),
    duration: TOAST_MS,
    action: { label, onClick: () => router.push(path) },
  })

useMeetingEvent(['RING', 'RING_CANCELED'], (event) => {
  if (event.type === 'RING') {
    // The ringing says it better
    dismissToast(`MEETING_STARTED-${event.meetingCode}`)
    ring.value = event
  } else if (ring.value?.meetingCode === event.meetingCode) {
    ring.value = null
  }
})

useMeetingEvent(
  ['MEETING_INVITED', 'MEETING_STARTED', 'MEETING_REMINDER', 'RECORDING_READY', 'NOTES_READY'],
  (event) => {
    const path = `/meet/${event.meetingCode}`
    const isOnMeetingPage = route.path === path

    switch (event.type) {
      case 'MEETING_INVITED': {
        const { invitedByName, title, scheduledStartAt } = event.data
        const time = scheduledStartAt ? ` lúc ${dayjs(scheduledStartAt).format('HH:mm DD/MM')}` : ''
        notify(event, `${invitedByName} mời bạn tham gia '${title}'${time}`, 'Xem', path)
        break
      }
      case 'MEETING_STARTED': {
        if (isOnMeetingPage || ring.value?.meetingCode === event.meetingCode) break
        const { title, groupName } = event.data
        const group = groupName ? ` (${groupName})` : ''
        notify(event, `'${title}'${group} đã bắt đầu`, 'Tham gia', path)
        break
      }
      case 'MEETING_REMINDER': {
        if (isOnMeetingPage) break
        const { title, scheduledStartAt } = event.data
        const time = dayjs(scheduledStartAt).format('HH:mm')
        notify(event, `'${title}' sẽ bắt đầu lúc ${time}`, 'Tham gia', path)
        break
      }
      case 'RECORDING_READY':
        notify(
          event,
          `Bản ghi của '${event.data.title}' đã sẵn sàng`,
          'Xem',
          `/meet?recordings=${event.meetingCode}`,
        )
        break
      case 'NOTES_READY':
        notify(
          event,
          `Ghi chú AI của '${event.data.title}' đã sẵn sàng`,
          'Xem',
          `/meet?notes=${event.meetingCode}&session=${event.data.sessionId}`,
        )
        break
    }
  },
)
</script>
