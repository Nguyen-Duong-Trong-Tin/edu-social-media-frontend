<template>
  <li
    class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
  >
    <div class="min-w-0 flex-1 basis-52">
      <div class="flex items-center gap-2">
        <span
          v-if="meeting.live"
          class="shrink-0 rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-bold text-red-600"
        >
          Đang họp
        </span>
        <span class="truncate font-bold text-slate-900">{{ meeting.title }}</span>
      </div>
      <div class="mt-1 truncate text-sm text-slate-500">{{ details }}</div>
    </div>

    <div class="flex flex-wrap items-center gap-0.5">
      <Button
        v-for="{ label, name, icon, run } in buttons"
        :key="label"
        variant="ghost"
        size="icon"
        :title="label"
        :aria-label="name"
        class="rounded-full text-slate-500"
        @click="run"
      >
        <component :is="icon" />
      </Button>
      <Button
        :variant="meeting.live ? 'default' : 'outline'"
        class="ml-auto px-4 sm:ml-1.5"
        :disabled="!canJoin"
        @click="emit('join')"
      >
        Tham gia
      </Button>
    </div>
  </li>
</template>

<script setup lang="ts">
import { Copy, FileText, Pencil, SquarePlay, Sparkles, Trash2 } from '@lucide/vue'
import dayjs from 'dayjs'
import { computed } from 'vue'

import { Button } from '@/components/ui/button'
import type { IMeeting } from '@/interfaces/meetings'
import { copyJoinUrl } from '@/utils/meetingCode'

const props = defineProps<{ meeting: IMeeting; isHost: boolean; canJoin: boolean }>()
const emit = defineEmits<{
  join: []
  edit: []
  delete: []
  showRecordings: []
  showTranscript: []
  showNotes: []
}>()

const details = computed(() => {
  const { live, liveStartedAt, scheduledStartAt, groupName, hostName } = props.meeting
  const time = live ? (liveStartedAt ?? scheduledStartAt) : scheduledStartAt
  return [time && dayjs(time).format('DD/MM HH:mm'), groupName, hostName]
    .filter(Boolean)
    .join(' · ')
})

const buttons = computed(() => {
  const { title, code } = props.meeting
  return [
    ...(props.isHost
      ? [
          { label: 'Sửa', name: `Sửa ${title}`, icon: Pencil, run: () => emit('edit') },
          { label: 'Xoá', name: `Xoá ${title}`, icon: Trash2, run: () => emit('delete') },
          {
            label: 'Bản chép lời',
            name: `Bản chép lời của ${title}`,
            icon: FileText,
            run: () => emit('showTranscript'),
          },
          {
            label: 'Ghi chú AI',
            name: `Ghi chú AI của ${title}`,
            icon: Sparkles,
            run: () => emit('showNotes'),
          },
        ]
      : []),
    {
      label: 'Bản ghi',
      name: `Bản ghi của ${title}`,
      icon: SquarePlay,
      run: () => emit('showRecordings'),
    },
    {
      label: 'Sao chép đường liên kết',
      name: `Sao chép đường liên kết của ${title}`,
      icon: Copy,
      run: () => copyJoinUrl(code),
    },
  ]
})
</script>
