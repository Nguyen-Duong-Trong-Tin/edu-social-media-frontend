<template>
  <BaseDialog
    v-model:open="isOpen"
    :title="kind === 'mutual' ? 'Bạn chung' : 'Tất cả bạn bè'"
    :width="480"
  >
    <FriendList :user-id="userId" :kind="kind" @leave="isOpen = false" />
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import FriendList from './FriendList.vue'

// Everyone's friends, or those in common with the current user
defineProps<{ userId: number; kind: 'all' | 'mutual' }>()
const isOpen = defineModel<boolean>('open', { required: true })
</script>
