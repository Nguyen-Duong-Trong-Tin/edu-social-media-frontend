<template>
  <ul class="flex flex-col gap-1 px-3 pb-5">
    <li v-for="{ name, icon, title, description, badge } in activities" :key="name">
      <button
        type="button"
        class="flex w-full items-center gap-4 rounded-xl p-3 text-left hover:bg-white/10"
        @click="panel = name"
      >
        <span
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted"
          aria-hidden="true"
        >
          <component :is="icon" :size="20" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-medium">{{ title }}</span>
          <span class="block text-xs text-muted-foreground">{{ description }}</span>
        </span>
        <CountBadge :count="badge" class="bg-[#1a73e8]" />
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import {
  Captions,
  CircleDot,
  ListChecks,
  MessageCircleQuestion,
  NotebookPen,
  Split,
} from '@lucide/vue'
import { computed } from 'vue'
import type { Component } from 'vue'

import CountBadge from '@/components/common/CountBadge.vue'

import { useActivities } from '../composables/useActivities'
import { useMeetingUi } from '../composables/useMeetingUi'
import type { PanelName } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'

interface IActivity {
  // Panel it opens
  name: PanelName
  icon: Component
  title: string
  description: string
  isForHosts?: boolean
  badge?: number
}

const { panel } = useMeetingUi()
const { canModerate } = useMyRole()
const { newPolls, newQuestions } = useActivities()

const activities = computed(() => {
  const all: IActivity[] = [
    {
      name: 'recording',
      icon: CircleDot,
      title: 'Ghi lại',
      description: 'Ghi lại cuộc họp để xem sau',
      isForHosts: true,
    },
    {
      name: 'captions',
      icon: Captions,
      title: 'Phụ đề và bản chép lời',
      description: 'Hiện và lưu lại lời nói trong cuộc họp',
    },
    {
      name: 'notes',
      icon: NotebookPen,
      title: 'Ghi chú cho tôi',
      description: 'Tự động tóm tắt nội dung cuộc họp',
      isForHosts: true,
    },
    {
      name: 'polls',
      icon: ListChecks,
      title: 'Bình chọn',
      description: 'Hỏi ý kiến mọi người',
      badge: newPolls.value,
    },
    {
      name: 'questions',
      icon: MessageCircleQuestion,
      title: 'Hỏi đáp',
      description: 'Thu thập câu hỏi của người tham gia',
      badge: newQuestions.value,
    },
    {
      name: 'breakouts',
      icon: Split,
      title: 'Phòng nhóm nhỏ',
      description: 'Chia mọi người thành các nhóm',
      isForHosts: true,
    },
  ]
  return all.filter(({ isForHosts }) => canModerate.value || !isForHosts)
})
</script>
