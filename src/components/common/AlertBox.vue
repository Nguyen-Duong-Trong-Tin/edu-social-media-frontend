<template>
  <AlertDialogRoot :open="open">
    <AlertDialogPortal :to="portalTarget">
      <AlertDialogOverlay class="fixed inset-0 z-50 bg-slate-950/50 dark:bg-black/60" />
      <AlertDialogContent
        class="fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-5 rounded-2xl bg-white p-6 font-hanken text-slate-800 shadow-xl outline-none dark:bg-popover dark:text-popover-foreground"
        :aria-describedby="description ? undefined : ''"
        @escape-key-down.prevent="emit('escape')"
      >
        <div>
          <AlertDialogTitle
            class="text-lg font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-popover-foreground"
          >
            {{ title }}
          </AlertDialogTitle>
          <AlertDialogDescription
            v-if="description"
            class="mt-1 text-sm text-slate-600 dark:text-muted-foreground"
          >
            {{ description }}
          </AlertDialogDescription>
        </div>
        <div class="flex flex-wrap justify-end gap-2">
          <slot />
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<script setup lang="ts">
import {
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
} from 'reka-ui'

import { usePortalTarget } from '@/composables/usePortalTarget'

// Has to be answered: only what is in the slot, its buttons, closes it. See ConfirmDialog for the
// usual two
withDefaults(defineProps<{ open: boolean; title: string; description?: string }>(), {
  description: undefined,
})
const emit = defineEmits<{ escape: [] }>()

const portalTarget = usePortalTarget()
</script>
