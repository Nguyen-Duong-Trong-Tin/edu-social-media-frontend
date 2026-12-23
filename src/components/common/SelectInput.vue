<template>
  <div class="relative" :class="$attrs.class">
    <select
      v-bind="{ ...$attrs, class: undefined }"
      v-model="value"
      class="h-9 w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border border-input bg-transparent pl-2.5 pr-8 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <ChevronDown
      :size="16"
      class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-muted-foreground"
      aria-hidden="true"
    />
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
import { ChevronDown } from '@lucide/vue'

// The list of the browser itself, which works well on phones
defineOptions({ inheritAttrs: false })
defineProps<{ options: { value: T; label: string }[] }>()
const value = defineModel<T>({ required: true })
</script>
