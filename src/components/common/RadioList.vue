<template>
  <div role="radiogroup" :aria-label="label" class="flex flex-col gap-2.5">
    <label
      v-for="option in options"
      :key="option.value"
      class="flex cursor-pointer items-start gap-2.5 text-sm"
    >
      <input
        v-model="value"
        type="radio"
        :name="name"
        :value="option.value"
        class="mt-0.5 h-4 w-4 shrink-0 accent-primary"
      />
      <span>
        <span class="font-semibold">{{ option.label }}</span>
        <span v-if="option.description" class="block text-xs text-muted-foreground">
          {{ option.description }}
        </span>
      </span>
    </label>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import { useId } from 'vue'

defineProps<{
  label: string
  options: { value: T; label: string; description?: string }[]
}>()
const value = defineModel<T>({ required: true })

const name = useId()
</script>
