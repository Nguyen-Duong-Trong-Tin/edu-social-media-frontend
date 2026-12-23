<template>
  <ToastCard
    :user="request.user"
    text="đã gửi cho bạn lời mời kết bạn"
    :duration-ms="result ? 3000 : undefined"
    :is-paused="isPaused"
    @close-toast="emit('closeToast')"
  >
    <p v-if="request.mutualFriendCount" class="text-slate-500">
      {{ request.mutualFriendCount }} bạn chung
    </p>
    <p v-if="result" role="status" class="mt-1 font-semibold text-green-700">{{ result }}</p>
    <div v-else class="mt-2 flex gap-2">
      <Button size="sm" class="px-3" :disabled="isBusy" @click="answer(true)">Xác nhận</Button>
      <Button size="sm" variant="secondary" class="px-3" :disabled="isBusy" @click="answer(false)">
        Xoá
      </Button>
    </div>
  </ToastCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

import { Button } from '@/components/ui/button'
import { useRelationshipChange } from '@/composables/useRelationshipChange'
import type { IFriendRequest } from '@/interfaces/friends'
import { getFriendErrorMessage } from '@/utils/friendError'
import { answerFriendRequest } from '@/utils/friendRequest'

import ToastCard from './ToastCard.vue'

const props = defineProps<{ request: IFriendRequest; isPaused?: boolean }>()
const emit = defineEmits<{ closeToast: [] }>()

const isBusy = ref(false)
const result = ref('')

// Also when it was answered elsewhere on the page
useRelationshipChange(({ userId, status }) => {
  if (userId !== props.request.user.id || status === 'REQUEST_RECEIVED') return
  result.value = status === 'FRIENDS' ? 'Đã là bạn bè' : 'Đã xoá lời mời'
})

const answer = async (accept: boolean) => {
  isBusy.value = true
  try {
    await answerFriendRequest(props.request, accept)
  } catch (error) {
    emit('closeToast')
    toast.error(getFriendErrorMessage(error))
  } finally {
    isBusy.value = false
  }
}
</script>
