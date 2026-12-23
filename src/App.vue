<script setup lang="ts">
import { Toaster } from 'vue-sonner';
import 'vue-sonner/style.css';

import MeetingNotifier from '@/components/app/MeetingNotifier.vue';
import { useAuth } from '@/composables/useAuth';
import { useFriendNotifications } from '@/composables/useFriendNotifications';
import { useRealtimeConnection } from '@/composables/useRealtime';

useAuth().refreshMe();
useRealtimeConnection();
useFriendNotifications();
</script>

<template>
  <router-view />
  <MeetingNotifier />
  <Toaster position="bottom-right" richColors />
</template>

<style scoped></style>
