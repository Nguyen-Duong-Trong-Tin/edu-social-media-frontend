<template>
  <main
    class="mx-auto grid w-full max-w-[1280px] flex-grow content-start gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-14"
  >
    <div class="min-w-0">
      <h1 class="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
        Họp video cho lớp học và nhóm của bạn
      </h1>
      <p class="mb-8 mt-4 text-lg text-slate-500">
        Kết nối, cộng tác và học tập ở mọi nơi với EduMeet
      </p>

      <div class="flex flex-wrap items-start gap-3">
        <ActionMenu :actions="newMeetingActions" align="start">
          <LoadingButton size="lg" class="px-4" :loading="isCreating">
            <template #icon><Video /></template>
            Cuộc họp mới
          </LoadingButton>
        </ActionMenu>

        <form class="min-w-60 flex-1" @submit.prevent="join">
          <div class="flex gap-2">
            <div class="relative flex-1">
              <Keyboard
                :size="18"
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                v-model="codeInput"
                placeholder="Nhập mã hoặc đường liên kết"
                aria-label="Nhập mã hoặc đường liên kết"
                autocomplete="off"
                class="h-10 bg-white pl-10"
                :aria-invalid="codeError ? true : undefined"
                :aria-describedby="codeError ? 'code-error' : undefined"
                @update:model-value="codeError = ''"
              />
            </div>
            <Button
              type="submit"
              variant="ghost"
              size="lg"
              class="px-4"
              :disabled="!codeInput.trim()"
            >
              Tham gia
            </Button>
          </div>
          <p v-if="codeError" id="code-error" role="alert" class="mt-1 text-sm text-red-600">
            {{ codeError }}
          </p>
        </form>
      </div>

      <CallCard class="mt-8" />
    </div>

    <div class="flex min-w-0 flex-col gap-8">
      <LoadingSpinner v-if="isLoading" class="mt-16" />
      <section v-for="{ title, meetings } in lists" v-else :key="title" :aria-label="title">
        <h2 class="mb-3 font-bold text-slate-900">{{ title }}</h2>
        <MeetingList :meetings="meetings" :reload="load" />
      </section>
    </div>

    <MeetingLinkDialog :code="linkCode" @close="linkCode = null" />
    <ScheduleMeetingDialog v-model:open="isScheduling" @saved="load" />
    <MeetingRecordingsDialog :code="codeInQuery('recordings')" @close="clearQuery" />
    <!-- Only hosts are told about notes, so only they come here -->
    <MeetingNotesDialog
      :code="codeInQuery('notes')"
      :session-id="Number(route.query.session) || undefined"
      can-generate
      @close="clearQuery"
    />
  </main>
</template>

<script setup lang="ts">
import { CalendarPlus, Keyboard, Link, Plus, Video } from '@lucide/vue'
import { computed, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { createMeetingApi, findMeetingsApi } from '@/apis/meetings'
import ActionMenu from '@/components/common/ActionMenu.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import CallCard from '@/components/meet/CallCard.vue'
import MeetingLinkDialog from '@/components/meet/MeetingLinkDialog.vue'
import MeetingList from '@/components/meet/MeetingList.vue'
import MeetingNotesDialog from '@/components/meet/MeetingNotesDialog.vue'
import MeetingRecordingsDialog from '@/components/meet/MeetingRecordingsDialog.vue'
import ScheduleMeetingDialog from '@/components/meet/ScheduleMeetingDialog.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useMeetingEvent } from '@/composables/useRealtime'
import type { IMeeting } from '@/interfaces/meetings'
import type { IMenuAction } from '@/interfaces/ui'
import { normalizeMeetingCode } from '@/utils/meetingCode'
import { getMeetingErrorMessage } from '@/utils/meetingError'

const route = useRoute()
const router = useRouter()

const live = shallowRef<IMeeting[]>([])
const upcoming = shallowRef<IMeeting[]>([])
const past = shallowRef<IMeeting[]>([])
const isLoading = ref(true)
const isCreating = ref(false)
const codeInput = ref('')
const codeError = ref('')
const linkCode = ref<string | null>(null)
const isScheduling = ref(false)

const lists = computed(() => [
  { title: 'Đang diễn ra', meetings: live.value },
  { title: 'Sắp tới', meetings: upcoming.value },
  ...(past.value.length ? [{ title: 'Đã họp', meetings: past.value }] : []),
])

const load = async () => {
  try {
    const [liveNow, comingUp, held] = await Promise.all([
      findMeetingsApi({ scope: 'LIVE' }),
      findMeetingsApi({ scope: 'UPCOMING', size: 10 }),
      findMeetingsApi({ scope: 'PAST', size: 5 }),
    ])
    live.value = liveNow.data.items
    upcoming.value = comingUp.data.items
    // A meeting held before can be live again or have a new date
    const listedIds = [...live.value, ...upcoming.value].map(({ id }) => id)
    past.value = held.data.items.filter(({ id }) => !listedIds.includes(id))
  } catch {
    toast.error('Không tải được danh sách cuộc họp')
  } finally {
    isLoading.value = false
  }
}
load()

useMeetingEvent(['MEETING_STARTED', 'MEETING_INVITED'], load)

const createNow = async (onCreated: (code: string) => void) => {
  isCreating.value = true
  try {
    onCreated((await createMeetingApi({})).data.code)
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Không tạo được cuộc họp'))
  } finally {
    isCreating.value = false
  }
}

const newMeetingActions: IMenuAction[] = [
  {
    label: 'Tạo cuộc họp để dùng sau',
    icon: Link,
    onSelect: () =>
      createNow((code) => {
        linkCode.value = code
      }),
  },
  {
    label: 'Bắt đầu cuộc họp tức thì',
    icon: Plus,
    onSelect: () => createNow((code) => router.push(`/meet/${code}?instant=1`)),
  },
  {
    label: 'Lên lịch cuộc họp',
    icon: CalendarPlus,
    onSelect: () => {
      isScheduling.value = true
    },
  },
]

const join = () => {
  const code = normalizeMeetingCode(codeInput.value)
  if (code) router.push(`/meet/${code}`)
  else if (codeInput.value.trim()) {
    codeError.value = 'Mã không đúng. Mã cuộc họp gồm 10 chữ cái, ví dụ abc-defg-hij.'
  }
}

// From a notification
const codeInQuery = (name: 'recordings' | 'notes') => {
  const value = route.query[name]
  return typeof value === 'string' ? normalizeMeetingCode(value) : null
}
const clearQuery = () => router.replace('/meet')
</script>
