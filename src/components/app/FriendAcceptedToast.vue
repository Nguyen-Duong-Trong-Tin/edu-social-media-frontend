<template>
  <ToastCard
    :user="user"
    text="đã chấp nhận lời mời kết bạn của bạn"
    :is-paused="isPaused"
    @close-toast="emit('closeToast')"
  >
    <div class="mt-1">
      <router-link
        :to="`/profile/${user.slug}`"
        class="font-semibold text-blue-600 hover:underline"
        @click="emit('closeToast')"
      >
        Xem
      </router-link>
    </div>
  </ToastCard>
</template>

<script setup lang="ts">
import type { IUserBrief } from '@/interfaces/users'

import ToastCard from './ToastCard.vue'

defineProps<{ user: IUserBrief; isPaused?: boolean }>()
const emit = defineEmits<{ closeToast: [] }>()
</script>
