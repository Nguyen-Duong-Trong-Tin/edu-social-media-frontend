<template>
  <div class="flex items-center justify-between gap-4 text-sm">
    <label :for="id">{{ label }}</label>
    <SwitchRoot
      :id="id"
      v-model="isOn"
      :disabled="disabled"
      class="inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary dark:bg-border dark:data-[state=checked]:bg-primary"
    >
      <SwitchThumb
        class="h-5 w-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5 dark:data-[state=checked]:bg-primary-foreground"
      />
    </SwitchRoot>
  </div>
</template>

<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useId } from 'vue'

defineProps<{ label: string; disabled?: boolean }>()
const isOn = defineModel<boolean>({ required: true })

const id = useId()
</script>
