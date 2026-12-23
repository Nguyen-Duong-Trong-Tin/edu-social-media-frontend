<template>
  <div class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
    <!-- Side by side, so several at once do not cover each other -->
    <div
      v-for="{ id, emoji, name } in reactions"
      :key="id"
      :data-reaction="emoji"
      class="flying absolute bottom-4 flex flex-col items-center gap-1"
      :style="{ left: `${24 + (id % 6) * 44}px` }"
    >
      <span class="text-4xl">{{ emoji }}</span>
      <span class="max-w-32 truncate rounded-full bg-black/70 px-2 py-0.5 text-xs">{{ name }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useReactions } from '../composables/useReactions'

// Emojis flying up in the bottom left corner
const { reactions } = useReactions()
</script>

<style scoped>
.flying {
  animation: fly 3.8s ease-out both;
}

@keyframes fly {
  from {
    opacity: 0;
    transform: scale(0.5);
  }

  33%,
  67% {
    opacity: 1;
  }

  to {
    opacity: 0;
    transform: translateY(-420px);
  }
}
</style>
