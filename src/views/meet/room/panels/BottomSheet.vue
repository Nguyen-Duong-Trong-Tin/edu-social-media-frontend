<template>
  <DialogRoot open @update:open="emit('close')">
    <DialogPortal :to="portalTarget">
      <DialogOverlay class="fixed inset-0 z-40 bg-black/50" />
      <DialogContent
        class="fixed inset-x-0 bottom-0 z-40 flex h-[80dvh] flex-col rounded-t-2xl bg-popover font-hanken text-popover-foreground outline-none"
        aria-describedby=""
        @interact-outside="isInToast($event) && $event.preventDefault()"
      >
        <header class="flex shrink-0 items-center justify-between py-3 pl-5 pr-3">
          <DialogTitle class="text-lg">{{ title }}</DialogTitle>
          <DialogClose
            aria-label="Đóng"
            class="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          >
            <X :size="20" aria-hidden="true" />
          </DialogClose>
        </header>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'

import { usePortalTarget } from '@/composables/usePortalTarget'
import { isInToast } from '@/utils/toast'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()

const portalTarget = usePortalTarget()
</script>
