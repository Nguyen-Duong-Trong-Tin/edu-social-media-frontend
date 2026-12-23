<template>
  <button
    type="button"
    aria-label="Rời khỏi cuộc gọi"
    title="Rời khỏi cuộc gọi"
    class="flex h-11 w-16 shrink-0 items-center justify-center rounded-full bg-[#ea4335] text-white outline-none hover:bg-[#d93025] focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <Phone :size="22" class="rotate-[135deg]" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { Phone } from '@lucide/vue'
</script>
