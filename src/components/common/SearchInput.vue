<template>
  <div class="relative">
    <Search
      :size="16"
      class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      aria-hidden="true"
    />
    <Input v-model="text" type="search" :placeholder="label" :aria-label="label" class="pl-9" />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@lucide/vue'
import { refDebounced } from '@vueuse/core'
import { ref, watch } from 'vue'

import { Input } from '@/components/ui/input'

const SEARCH_DELAY_MS = 300

defineProps<{ label: string }>()
// Changes a moment after the typing stopped
const keyword = defineModel<string>({ required: true })

const text = ref(keyword.value)
const settled = refDebounced(text, SEARCH_DELAY_MS)
watch(settled, (value) => {
  keyword.value = value.trim()
})
</script>
