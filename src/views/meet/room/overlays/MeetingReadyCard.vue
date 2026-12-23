<template>
  <div
    role="dialog"
    aria-label="Cuộc họp của bạn đã sẵn sàng"
    class="fixed bottom-24 left-4 z-30 flex w-[calc(100vw-2rem)] max-w-[22.5rem] flex-col gap-4 rounded-xl bg-white p-5 text-[#202124] shadow-2xl"
  >
    <div class="flex items-start justify-between gap-2">
      <h2 class="text-lg font-medium">Cuộc họp của bạn đã sẵn sàng</h2>
      <button
        type="button"
        aria-label="Đóng"
        class="rounded-full p-1.5 hover:bg-slate-100"
        @click="emit('close')"
      >
        <X :size="18" aria-hidden="true" />
      </button>
    </div>
    <button
      type="button"
      class="flex items-center gap-2 self-start rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      @click="dialog = 'invite'"
    >
      <UserPlus :size="18" aria-hidden="true" />
      Thêm người khác
    </button>
    <p class="text-sm text-slate-500">Hoặc chia sẻ đường liên kết này với người bạn muốn mời họp</p>
    <div
      class="flex items-center justify-between gap-2 rounded bg-slate-100 py-1 pl-3 pr-1 text-sm"
    >
      <span class="truncate">{{ buildJoinUrl(code) }}</span>
      <button
        type="button"
        aria-label="Sao chép đường liên kết"
        title="Sao chép đường liên kết"
        class="rounded p-2 hover:bg-slate-200"
        @click="copyJoinUrl(code)"
      >
        <Copy :size="16" aria-hidden="true" />
      </button>
    </div>
    <p class="text-xs text-slate-500">
      Người dùng link này cần được bạn cho phép khi không thuộc danh sách tin cậy
    </p>
  </div>
</template>

<script setup lang="ts">
import { Copy, UserPlus, X } from '@lucide/vue'

import { buildJoinUrl, copyJoinUrl } from '@/utils/meetingCode'

import { useMeetingUi } from '../composables/useMeetingUi'

// Shown to the host of an instant meeting. It does not cover the room
const emit = defineEmits<{ close: [] }>()

const { code, dialog } = useMeetingUi()
</script>
