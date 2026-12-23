<template>
  <Button :variant="variant" :size="size" :disabled="loading || disabled" :aria-busy="loading">
    <LoaderCircle v-if="loading" class="animate-spin" aria-hidden="true" />
    <slot v-else name="icon" />
    <slot />
  </Button>
</template>

<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'

import { Button, type ButtonVariants } from '@/components/ui/button'

// The icon slot makes place for the spinner
defineProps<{
  loading?: boolean
  disabled?: boolean
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
}>()
</script>
