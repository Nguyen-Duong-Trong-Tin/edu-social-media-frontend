<template>
  <main
    class="flex flex-grow flex-col items-center justify-center gap-3 px-6 py-20 text-center font-hanken"
  >
    <component :is="icon" :size="56" class="text-slate-300" aria-hidden="true" />
    <h1 class="text-2xl font-extrabold text-slate-900 [overflow-wrap:anywhere]">{{ title }}</h1>
    <p v-if="text" class="text-slate-500">{{ text }}</p>
    <div class="mt-2 flex flex-wrap justify-center gap-2"><slot /></div>
  </main>
</template>

<script setup lang="ts">
import { FileQuestion } from '@lucide/vue'
import type { Component } from 'vue'

// Takes the place of a page that cannot be shown
withDefaults(defineProps<{ title: string; text?: string; icon?: Component }>(), {
  text: undefined,
  icon: () => FileQuestion,
})
</script>
