<template>
  <LoadingSpinner :size="36" />
  <h1 class="text-2xl font-extrabold tracking-tight">Đang yêu cầu tham gia…</h1>
  <p role="status" class="text-slate-500">Bạn sẽ vào khi có người cho phép</p>
  <Button variant="outline" size="lg" class="rounded-full px-6" @click="emit('cancel')">Huỷ</Button>
</template>

<script setup lang="ts">
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { Button } from '@/components/ui/button'

const emit = defineEmits<{ cancel: [] }>()
</script>
