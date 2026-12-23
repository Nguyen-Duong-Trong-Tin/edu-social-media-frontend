<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-slate-700 dark:text-foreground">{{
      label
    }}</label>
    <slot
      :field="{
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${id}-error` : undefined,
      }"
    />
    <p
      v-if="error"
      :id="`${id}-error`"
      role="alert"
      class="text-sm text-red-600 dark:text-destructive"
    >
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue'

// <FormField v-slot="{ field }" label="…"><Input v-bind="field" v-model="…" /></FormField>
defineProps<{ label: string; error?: string }>()

const id = useId()
</script>
