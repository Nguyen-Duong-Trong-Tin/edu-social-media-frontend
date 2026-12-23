<template>
  <div role="status" class="flex justify-center">
    <LoaderCircle class="animate-spin text-blue-600" :size="size" aria-hidden="true" />
    <span class="sr-only">Đang tải…</span>
  </div>
</template>

<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'

withDefaults(defineProps<{ size?: number }>(), { size: 28 })
</script>
