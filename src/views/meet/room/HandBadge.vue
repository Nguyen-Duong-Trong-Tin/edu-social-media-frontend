<template>
  <span
    role="img"
    :aria-label="`Giơ tay thứ ${rank}`"
    class="flex h-7 shrink-0 items-center rounded-full bg-foreground px-2 text-sm font-medium text-background"
  >
    ✋ {{ rank }}
  </span>
</template>

<script setup lang="ts">
// Place in the line of raised hands, from 1
defineProps<{ rank: number }>()
</script>
