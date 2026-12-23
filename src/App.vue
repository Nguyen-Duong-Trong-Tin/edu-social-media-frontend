<script setup lang="ts">
import { useRoute } from 'vue-router';
import { Toaster } from 'vue-sonner';
import 'vue-sonner/style.css';

import MeetingNotifier from '@/components/app/MeetingNotifier.vue';
import { useAuth } from '@/composables/useAuth';
import { useFriendNotifications } from '@/composables/useFriendNotifications';
import { useRealtimeConnection } from '@/composables/useRealtime';

useAuth().refreshMe();
useRealtimeConnection();
useFriendNotifications();

const route = useRoute();
</script>

<template>
  <router-view />
  <MeetingNotifier />
  <!-- The controls of a meeting are at the bottom -->
  <Toaster :position="route.name === 'meeting' ? 'top-right' : 'bottom-right'" richColors />
</template>

<style scoped></style>
