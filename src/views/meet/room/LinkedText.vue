<template>
  <template v-for="({ url, text: rest }, index) in parts" :key="index"
    ><a
      v-if="url"
      :href="url"
      target="_blank"
      rel="noopener noreferrer"
      class="break-all text-primary underline"
      >{{ url }}</a
    >{{ rest }}</template
  >
</template>

<script setup lang="ts">
import { computed } from 'vue'

// Plain text whose web addresses can be clicked. There is no white space in the template, as it
// would show between the parts
const props = defineProps<{ text: string }>()

const URL_PATTERN = /(https?:\/\/[^\s<>"]+)/g
// Punctuation right after a link usually belongs to the sentence
const TRAILING_PATTERN = /[.,;:!?)\]}'’]+$/

const parts = computed(() =>
  // With one group in the pattern, every second part is an address
  props.text.split(URL_PATTERN).map((part, index) => {
    if (index % 2 === 0) return { url: '', text: part }
    const trailing = TRAILING_PATTERN.exec(part)?.[0] ?? ''
    return { url: part.slice(0, part.length - trailing.length), text: trailing }
  }),
)
</script>
