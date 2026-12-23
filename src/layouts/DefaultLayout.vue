<template>
  <div class="flex min-h-screen flex-col bg-slate-50 font-hanken text-slate-800">
    <AppHeader />
    <AnnouncementBar />
    <router-view />
  </div>
</template>

<script setup lang="ts">
import AnnouncementBar from '@/components/app/AnnouncementBar.vue'
import AppHeader from '@/components/app/AppHeader.vue'
</script>
