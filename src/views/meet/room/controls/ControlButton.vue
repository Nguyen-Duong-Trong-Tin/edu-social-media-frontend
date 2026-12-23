<template>
  <button
    type="button"
    :aria-label="badge ? `${label} (${badge})` : label"
    :aria-pressed="isActive"
    :title="label"
    :disabled="disabled"
    class="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
    :class="colors"
  >
    <component :is="icon" :size="20" aria-hidden="true" />
    <CountBadge :count="badge" class="absolute right-0 top-0 bg-[#1a73e8]" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'

import CountBadge from '@/components/common/CountBadge.vue'

const props = withDefaults(
  defineProps<{
    label: string
    icon: Component
    // Switched on, e.g. an open panel
    isActive?: boolean
    // A microphone or a camera turned off
    isOff?: boolean
    disabled?: boolean
    // Without the round background, for the panels
    plain?: boolean
    badge?: number
  }>(),
  { isActive: undefined, badge: undefined },
)

const colors = computed(() => {
  if (props.isOff) return 'bg-[#ea4335] text-white hover:bg-[#d93025]'
  if (props.plain) return [props.isActive ? 'text-primary' : 'text-foreground', 'hover:bg-white/10']
  return props.isActive ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-[#4a4e52]'
})
</script>
