<template>
  <div class="overflow-hidden bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600">
    <img
      v-if="src && src !== brokenUrl"
      :src="src"
      alt=""
      referrerpolicy="no-referrer"
      class="h-full w-full object-cover"
      @error="brokenUrl = src"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// Height and corners come from the class
defineProps<{ src: string | null }>()

const brokenUrl = ref<string | null>(null)
</script>
