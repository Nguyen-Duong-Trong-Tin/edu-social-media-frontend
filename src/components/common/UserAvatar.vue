<template>
  <img
    v-if="avatar && avatar !== brokenUrl"
    :src="avatar"
    :alt="name"
    :title="name"
    referrerpolicy="no-referrer"
    class="shrink-0 rounded-full object-cover"
    :style="box"
    @error="brokenUrl = avatar"
  />
  <span
    v-else
    role="img"
    :aria-label="name"
    :title="name"
    class="inline-flex shrink-0 select-none items-center justify-center rounded-full font-medium leading-none text-white"
    :style="{
      ...box,
      backgroundColor: colorOf(userId),
      fontSize: size === '100%' ? '2rem' : `${size * 0.45}px`,
    }"
  >
    {{ initialOf(name) }}
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { colorOf, initialOf } from '@/utils/avatar'

const props = withDefaults(
  defineProps<{
    userId: number
    name: string
    avatar?: string | null
    // Pixels, or "100%" to fill the parent
    size?: number | '100%'
  }>(),
  { avatar: null, size: 32 },
)

const brokenUrl = ref<string | null>(null)
const box = computed(() => {
  const length = props.size === '100%' ? '100%' : `${props.size}px`
  return { width: length, height: length }
})
</script>
