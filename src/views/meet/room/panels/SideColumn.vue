<template>
  <aside
    :aria-label="title"
    class="flex w-[22.5rem] shrink-0 flex-col overflow-hidden rounded-xl bg-popover"
  >
    <header class="flex shrink-0 items-center justify-between py-3 pl-5 pr-3">
      <h2 class="text-lg">{{ title }}</h2>
      <button
        type="button"
        aria-label="Đóng"
        class="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
        @click="emit('close')"
      >
        <X :size="20" aria-hidden="true" />
      </button>
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto">
      <slot />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
</script>
