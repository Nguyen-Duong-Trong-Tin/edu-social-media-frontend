<template>
  <AlertDialogRoot :open="open" @update:open="setOpen">
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 z-50 bg-slate-950/50" />
      <AlertDialogContent
        class="fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-5 rounded-2xl bg-white p-6 font-hanken text-slate-800 shadow-xl outline-none"
        :aria-describedby="description ? undefined : ''"
        @escape-key-down="isBusy && $event.preventDefault()"
      >
        <div>
          <AlertDialogTitle class="text-lg font-bold text-slate-900 [overflow-wrap:anywhere]">
            {{ title }}
          </AlertDialogTitle>
          <AlertDialogDescription v-if="description" class="mt-1 text-sm text-slate-600">
            {{ description }}
          </AlertDialogDescription>
        </div>
        <div class="flex justify-end gap-2">
          <Button variant="outline" class="px-4" :disabled="isBusy" @click="setOpen(false)">
            {{ cancelText }}
          </Button>
          <LoadingButton
            class="px-4"
            :class="{ 'bg-red-600 text-white hover:bg-red-700': dangerous }"
            :loading="isBusy"
            @click="confirm"
          >
            {{ confirmText }}
          </LoadingButton>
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
import { ref } from 'vue'

import { Button } from '@/components/ui/button'

import LoadingButton from './LoadingButton.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    confirmText: string
    cancelText?: string
    dangerous?: boolean
    // Tells by itself what went wrong. The dialog closes when it is done, either way
    action: () => Promise<unknown> | void
  }>(),
  { description: undefined, cancelText: 'Huỷ' },
)
const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const isBusy = ref(false)

const setOpen = (open: boolean) => {
  if (!isBusy.value) emit('update:open', open)
}

const confirm = async () => {
  if (isBusy.value) return
  isBusy.value = true
  try {
    await props.action()
  } finally {
    isBusy.value = false
    setOpen(false)
  }
}
</script>
