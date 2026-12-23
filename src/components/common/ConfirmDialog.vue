<template>
  <AlertBox :open="open" :title="title" :description="description" @escape="close">
    <Button variant="outline" class="px-4" :disabled="isBusy" @click="close">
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
  </AlertBox>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button } from '@/components/ui/button'

import AlertBox from './AlertBox.vue'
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

const close = () => {
  if (!isBusy.value) emit('update:open', false)
}

const confirm = async () => {
  if (isBusy.value) return
  isBusy.value = true
  try {
    await props.action()
  } finally {
    isBusy.value = false
    close()
  }
}
</script>
