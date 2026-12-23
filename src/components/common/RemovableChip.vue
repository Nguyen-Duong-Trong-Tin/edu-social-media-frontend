<template>
  <span
    class="flex min-w-0 max-w-full items-center gap-1.5 rounded bg-slate-100 py-0.5 pl-1.5 text-sm dark:bg-muted"
  >
    <slot />
    <span class="truncate">{{ label }}</span>
    <button
      type="button"
      :aria-label="`Bỏ ${label}`"
      class="rounded p-1 text-slate-400 hover:text-slate-700 dark:text-muted-foreground dark:hover:text-foreground"
      @click="emit('remove')"
    >
      <X :size="14" aria-hidden="true" />
    </button>
  </span>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'

// Something picked in a field. The slot is for a picture before the text
defineProps<{ label: string }>()
const emit = defineEmits<{ remove: [] }>()
</script>
