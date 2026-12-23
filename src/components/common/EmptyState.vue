<template>
  <div class="flex flex-col items-center gap-2 px-4 py-10 text-center text-slate-500">
    <component :is="icon" :size="36" class="text-slate-300" aria-hidden="true" />
    <p class="text-sm font-medium">{{ text }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { Inbox } from '@lucide/vue'
import type { Component } from 'vue'

withDefaults(defineProps<{ text: string; icon?: Component }>(), { icon: () => Inbox })
</script>
