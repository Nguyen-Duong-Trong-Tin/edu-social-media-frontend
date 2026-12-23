<script setup lang="ts">
import { Toaster } from 'vue-sonner';
import 'vue-sonner/style.css';

import { useAuth } from '@/composables/useAuth';

useAuth().refreshMe();
</script>

<template>
  <router-view />
  <Toaster position="bottom-right" richColors />
</template>

<style scoped></style>
