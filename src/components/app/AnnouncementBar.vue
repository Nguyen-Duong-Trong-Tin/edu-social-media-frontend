<template>
  <section v-if="shown.length" aria-label="Thông báo từ quản trị viên">
    <div
      v-for="{ id, title, content, level } in shown"
      :key="id"
      class="border-b text-sm"
      :class="
        level === 'WARNING'
          ? 'border-amber-200 bg-amber-100 text-amber-950'
          : 'border-blue-100 bg-blue-50 text-blue-950'
      "
    >
      <div class="mx-auto flex max-w-[1280px] items-start gap-3 px-4 py-2.5 sm:px-6">
        <component
          :is="level === 'WARNING' ? TriangleAlert : Info"
          :size="18"
          class="mt-px shrink-0"
          aria-hidden="true"
        />
        <div class="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <div class="font-semibold">{{ title }}</div>
          <div class="whitespace-pre-line">{{ content }}</div>
        </div>
        <button
          type="button"
          :aria-label="`Đóng thông báo ${title}`"
          class="rounded p-1 opacity-70 hover:opacity-100"
          @click="dismiss(id)"
        >
          <X :size="16" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Info, TriangleAlert, X } from '@lucide/vue'
import { useEventListener, useIntervalFn } from '@vueuse/core'
import { computed, ref } from 'vue'

import { getActiveAnnouncementsApi } from '@/apis/announcements'
import type { IAnnouncement } from '@/interfaces/announcements'

// What the admins tell everybody, below the header. Each one stays closed on this device
const STORAGE_KEY = 'dismissedAnnouncements'
const MAX_REMEMBERED = 50
const REFRESH_MS = 5 * 60_000

const readDismissed = (): number[] => {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'number') : []
  } catch {
    return []
  }
}

const announcements = ref<IAnnouncement[]>([])
const dismissed = ref(readDismissed())
const shown = computed(() => announcements.value.filter(({ id }) => !dismissed.value.includes(id)))

const load = async () => {
  try {
    announcements.value = (await getActiveAnnouncementsApi()).data
  } catch {
    // What is shown stays when loading fails
  }
}

const refresh = () => {
  if (document.visibilityState === 'visible') load()
}

load()
useIntervalFn(refresh, REFRESH_MS)
useEventListener(document, 'visibilitychange', refresh)

const dismiss = (id: number) => {
  // Another tab may have closed others meanwhile
  dismissed.value = [...new Set([...readDismissed(), id])].slice(-MAX_REMEMBERED)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dismissed.value))
  } catch {
    // Without storage it only stays closed until the page is loaded again
  }
}
</script>
