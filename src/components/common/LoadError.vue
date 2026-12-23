<template>
  <div role="alert" class="py-6 text-center text-sm text-slate-500">
    {{ text }}
    <Button variant="link" class="px-1" @click="emit('retry')">Thử lại</Button>
  </div>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'

withDefaults(defineProps<{ text?: string }>(), { text: 'Không tải được danh sách.' })
const emit = defineEmits<{ retry: [] }>()
</script>
