<template>
  <div class="flex flex-col gap-8">
    <div
      v-for="meeting in live"
      :key="meeting.id"
      role="status"
      class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4 text-blue-900"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <span class="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500" />
        <span class="min-w-0 [overflow-wrap:anywhere]">
          Đang họp: <strong>{{ meeting.title }}</strong>
          <template v-if="meeting.liveStartedAt">
            · bắt đầu lúc {{ dayjs(meeting.liveStartedAt).format('HH:mm') }}
          </template>
        </span>
      </span>
      <Button as-child class="px-4">
        <router-link :to="`/meet/${meeting.code}`">
          <Video />
          Tham gia
        </router-link>
      </Button>
    </div>

    <div v-if="isManager" class="flex flex-wrap gap-3">
      <LoadingButton size="lg" class="px-4" :loading="isCreating" @click="create(startNow)">
        <template #icon><Video /></template>
        Bắt đầu họp ngay
      </LoadingButton>
      <Button
        v-for="{ label, icon, hint, run } in otherWays"
        :key="label"
        variant="outline"
        size="lg"
        class="px-4"
        :title="hint"
        :disabled="isCreating"
        @click="run"
      >
        <component :is="icon" />
        {{ label }}
      </Button>
    </div>

    <section aria-label="Sắp tới">
      <h2 class="mb-4 text-xl font-extrabold text-slate-900">Sắp tới</h2>
      <LoadingSpinner v-if="isLoading" class="py-6" />
      <MeetingList v-else :meetings="upcoming" :can-join="canJoin" :reload="load" />
    </section>

    <GroupSessions :group-id="group.id" :is-manager="isManager" />

    <ScheduleMeetingDialog v-model:open="isScheduling" :default-group-id="group.id" @saved="load" />
    <MeetingLinkDialog :code="linkCode" @close="linkCode = null" />
  </div>
</template>

<script setup lang="ts">
import { CalendarPlus, Link, Video } from '@lucide/vue'
import { useNow } from '@vueuse/core'
import dayjs from 'dayjs'
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { createMeetingApi, findMeetingsApi } from '@/apis/meetings'
import LoadingButton from '@/components/common/LoadingButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import MeetingLinkDialog from '@/components/meet/MeetingLinkDialog.vue'
import MeetingList from '@/components/meet/MeetingList.vue'
import ScheduleMeetingDialog from '@/components/meet/ScheduleMeetingDialog.vue'
import { Button } from '@/components/ui/button'
import { usePageReturn } from '@/composables/usePageReturn'
import { useMeetingEvent } from '@/composables/useRealtime'
import type { IMyGroup } from '@/interfaces/groups'
import type { IMeeting } from '@/interfaces/meetings'
import { isManagerOf } from '@/utils/groupRole'
import { tryMeetingAction } from '@/utils/meetingAction'

import GroupSessions from './GroupSessions.vue'

const JOIN_EARLY_MINUTES = 10
const CLOCK_MS = 30_000

const props = defineProps<{ group: IMyGroup }>()

const router = useRouter()
const isManager = computed(() => isManagerOf(props.group))

const live = shallowRef<IMeeting[]>([])
const upcoming = shallowRef<IMeeting[]>([])
const isLoading = ref(true)
const isCreating = ref(false)
const isScheduling = ref(false)
const linkCode = ref<string | null>(null)

const load = async () => {
  const groupId = props.group.id
  try {
    const [liveNow, comingUp] = await Promise.all([
      findMeetingsApi({ groupId, scope: 'LIVE' }),
      findMeetingsApi({ groupId, scope: 'UPCOMING' }),
    ])
    live.value = liveNow.data.items
    upcoming.value = comingUp.data.items
  } catch {
    toast.error('Không tải được cuộc họp của nhóm', { id: 'group-meetings' })
  } finally {
    isLoading.value = false
  }
}
load()

useMeetingEvent('MEETING_STARTED', ({ data }) => {
  if (data.groupId === props.group.id) load()
})
usePageReturn(load)

const now = useNow({ interval: CLOCK_MS })
const canJoin = ({ live: isLive, scheduledStartAt }: IMeeting) =>
  isLive ||
  !scheduledStartAt ||
  dayjs(now.value).isAfter(dayjs(scheduledStartAt).subtract(JOIN_EARLY_MINUTES, 'minute'))

const create = async (onCreated: (code: string) => void) => {
  isCreating.value = true
  await tryMeetingAction(async () => {
    const { data } = await createMeetingApi({ groupId: props.group.id })
    onCreated(data.code)
  }, 'Không tạo được cuộc họp')
  isCreating.value = false
}

const startNow = (code: string) => router.push(`/meet/${code}?instant=1`)

const otherWays = [
  {
    label: 'Lên lịch',
    icon: CalendarPlus,
    run: () => {
      isScheduling.value = true
    },
  },
  {
    label: 'Tạo link họp cố định',
    icon: Link,
    hint: 'Dùng một link cho cả học kỳ',
    run: () =>
      create((code) => {
        linkCode.value = code
      }),
  },
]
</script>
