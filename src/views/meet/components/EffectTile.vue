<template>
  <button
    type="button"
    :aria-label="effect.label"
    :aria-pressed="isSelected"
    :title="effect.label"
    class="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[#9aa0a6]/20 outline-offset-2 hover:bg-[#9aa0a6]/35"
    :class="{ 'outline outline-2 outline-primary': isSelected }"
  >
    <img v-if="image" :src="image" alt="" class="h-full w-full object-cover" />
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { getEffectImage } from '../utils/cameraEffects'
import type { ICameraEffect } from '../utils/cameraEffects'

// The slot is the icon of an effect without a picture
const props = defineProps<{ effect: ICameraEffect; isSelected: boolean }>()

const image = computed(() => getEffectImage(props.effect))
</script>
