<template>
  <Button size="lg" class="px-5" @click="router.push('/meet')">Quay lại màn hình chính</Button>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

import { Button } from '@/components/ui/button'

const router = useRouter()
</script>
