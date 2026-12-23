<template>
  <div
    v-if="isBarOpen && canReact"
    role="toolbar"
    aria-label="Biểu tượng cảm xúc"
    class="mx-auto mt-3 flex max-w-full shrink-0 gap-1 overflow-x-auto rounded-full bg-popover px-3 py-1.5"
  >
    <button
      v-for="emoji in EMOJIS"
      :key="emoji"
      type="button"
      :aria-label="`Gửi ${emoji}`"
      class="h-10 w-10 shrink-0 rounded-full text-2xl transition-transform hover:scale-[1.15] hover:bg-white/10"
      @click="react(emoji)"
    >
      {{ emoji }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { EMOJIS } from '../../utils/emojis'
import { useReactions } from '../composables/useReactions'

const { isBarOpen, canReact, react } = useReactions()
</script>
