<template>
  <span
    class="flex shrink-0 items-center justify-center overflow-hidden rounded-2xl text-white"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: colorOf(group.id),
    }"
  >
    <img
      v-if="group.avatar && group.avatar !== brokenUrl"
      :src="group.avatar"
      alt=""
      referrerpolicy="no-referrer"
      class="h-full w-full bg-white object-cover"
      @error="brokenUrl = group.avatar"
    />
    <AppIcon v-else name="groups" :size="size * 0.6" filled />
  </span>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import AppIcon from '@/components/common/AppIcon.vue'
import type { IGroup } from '@/interfaces/groups'
import { colorOf } from '@/utils/avatar'

defineProps<{
  group: IGroup
  // Pixels
  size: number
}>()

const brokenUrl = ref<string | null>(null)
</script>
