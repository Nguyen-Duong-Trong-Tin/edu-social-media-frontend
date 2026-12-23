<template>
  <AlertBox
    :open="!!pending"
    :title="`Bạn được chuyển vào ${pending?.name}`"
    :description="`Tự động chuyển sau ${joinIn} giây.`"
  >
    <Button class="px-4" @click="enter(pending)">Tham gia ngay</Button>
  </AlertBox>
</template>

<script setup lang="ts">
import AlertBox from '@/components/common/AlertBox.vue'
import { Button } from '@/components/ui/button'

import { useBreakouts } from '../composables/useBreakouts'

const { pending, joinIn, enter } = useBreakouts()
</script>
