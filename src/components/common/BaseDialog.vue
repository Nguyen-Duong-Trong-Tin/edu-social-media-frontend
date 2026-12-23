<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal :to="portalTarget">
      <DialogOverlay class="fixed inset-0 z-50 bg-slate-950/50 dark:bg-black/60" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl bg-white font-hanken text-slate-800 shadow-xl outline-none dark:bg-popover dark:text-popover-foreground"
        :style="{ maxWidth: `${width}px` }"
        :aria-describedby="description ? undefined : ''"
        @interact-outside="onInteractOutside"
        @escape-key-down="busy && $event.preventDefault()"
      >
        <div class="px-6 pb-3 pr-14 pt-5">
          <DialogTitle
            class="text-lg font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-popover-foreground"
          >
            {{ title }}
          </DialogTitle>
          <DialogDescription
            v-if="description"
            class="mt-1 text-sm text-slate-600 dark:text-muted-foreground"
          >
            {{ description }}
          </DialogDescription>
        </div>
        <div class="min-h-0 overflow-y-auto px-6 pb-6">
          <slot />
        </div>
        <!-- Last, so that what opens has the focus on its first field -->
        <DialogClose as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="absolute right-4 top-4 text-slate-500 dark:text-muted-foreground"
            aria-label="Đóng"
            :disabled="busy"
          >
            <X />
          </Button>
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'

import { Button } from '@/components/ui/button'
import { usePortalTarget } from '@/composables/usePortalTarget'
import { isInToast } from '@/utils/toast'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    // At most, in pixels
    width?: number
    // Something is being saved: it cannot be closed
    busy?: boolean
    // A click beside the dialog does not throw away what was typed
    keepOnOutsideClick?: boolean
  }>(),
  { description: undefined, width: 520 },
)
const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const portalTarget = usePortalTarget()

const onInteractOutside = (event: Event) => {
  if (props.busy || props.keepOnOutsideClick || isInToast(event)) event.preventDefault()
}
</script>
