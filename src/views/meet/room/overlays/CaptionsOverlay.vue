<template>
  <div
    v-if="isOn && lines.length"
    role="log"
    aria-label="Phụ đề"
    class="pointer-events-none absolute inset-x-4 bottom-4 z-20 mx-auto flex max-w-3xl flex-col gap-1 rounded-lg bg-black/75 px-4 py-3 leading-snug"
    :class="SIZE_CLASSES[prefs.size]"
  >
    <p
      v-for="{ key, name, text, isFading } in lines"
      :key="key"
      class="transition-opacity duration-500 [overflow-wrap:anywhere]"
      :class="{ 'opacity-0': isFading }"
    >
      <span class="mr-1 font-medium text-primary">{{ name }}</span>
      {{ getTail(text) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useCaptions } from '../composables/useCaptions'
import type { CaptionSize } from '../composables/useCaptions'

const SIZE_CLASSES: Record<CaptionSize, string> = {
  small: 'text-sm',
  medium: 'text-lg',
  large: 'text-2xl',
}
const MAX_SHOWN = 160

// The end of a long text, cut between words: that is what is being said now
const getTail = (text: string) => {
  if (text.length <= MAX_SHOWN) return text
  const tail = text.slice(-MAX_SHOWN)
  return `…${tail.slice(tail.indexOf(' ') + 1)}`
}

const { isOn, lines, prefs } = useCaptions()
</script>
