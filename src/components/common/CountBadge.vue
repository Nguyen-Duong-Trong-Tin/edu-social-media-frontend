<template>
  <span
    v-if="count"
    class="min-w-[1.125rem] rounded-full px-1 text-center text-[11px] font-bold leading-[1.125rem] text-white"
    aria-hidden="true"
  >
    {{ count > 99 ? '99+' : count }}
  </span>
</template>

<script setup lang="ts">
// Nothing for 0. Give it a background, and tell the number in the name of what it belongs to
defineProps<{ count?: number }>()
</script>
