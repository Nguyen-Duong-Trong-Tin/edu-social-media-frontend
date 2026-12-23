<template>
  <main
    class="flex min-h-screen flex-col items-center justify-center gap-5 bg-white px-6 text-center font-hanken text-slate-900"
  >
    <h1 class="text-3xl font-extrabold tracking-tight [overflow-wrap:anywhere]">{{ title }}</h1>
    <p v-if="description" class="text-slate-500">{{ description }}</p>
    <div class="flex flex-wrap justify-center gap-3"><slot /></div>
  </main>
</template>

<script setup lang="ts">
// Takes the whole screen, e.g. for a wrong link or a finished meeting. The slot is for buttons
defineProps<{ title: string; description?: string }>()
</script>
