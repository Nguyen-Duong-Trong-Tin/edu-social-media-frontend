<template>
  <span class="flex h-3.5 items-center gap-0.5" aria-hidden="true">
    <span
      v-for="delay in [0, 150, 300]"
      :key="delay"
      class="w-[3px] rounded-full bg-primary"
      :class="isActive ? 'h-full animate-pulse' : 'h-[3px]'"
      :style="{ animationDelay: `${delay}ms`, animationDuration: '600ms' }"
    />
  </span>
</template>

<script setup lang="ts">
// Three bars that move while the person is speaking
defineProps<{ isActive: boolean }>()
</script>
