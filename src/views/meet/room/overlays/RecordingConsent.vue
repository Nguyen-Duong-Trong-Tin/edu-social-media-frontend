<template>
  <AlertBox
    :open="mustAsk"
    title="Cuộc họp này đang được ghi lại"
    description="Người tổ chức đã bắt đầu ghi. Nếu tiếp tục, bạn đồng ý được ghi lại."
  >
    <Button variant="outline" class="px-4" @click="room.disconnect()">Rời khỏi cuộc họp</Button>
    <Button class="px-4" @click="accept">Đã hiểu</Button>
  </AlertBox>
</template>

<script setup lang="ts">
import AlertBox from '@/components/common/AlertBox.vue'
import { Button } from '@/components/ui/button'

import { useRecording } from '../composables/useRecording'
import { useRoom } from '../composables/useRoom'

const room = useRoom()
const { mustAsk, accept } = useRecording()
</script>
