<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    class="flex h-14 w-14 items-center justify-center rounded-full border outline-none transition-colors focus-visible:ring-3 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50"
    :class="
      isOff
        ? 'border-red-500 bg-red-500 hover:bg-red-600'
        : 'border-white/70 bg-black/20 hover:bg-white/20'
    "
  >
    <component :is="icon" :size="24" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

// Round button over the picture of the camera
defineProps<{ label: string; icon: Component; isOff?: boolean }>()
</script>
