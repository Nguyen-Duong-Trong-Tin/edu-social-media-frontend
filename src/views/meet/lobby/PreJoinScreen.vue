<template>
  <template v-if="meeting.joinMode === 'DENIED'">
    <h1 class="text-2xl font-extrabold tracking-tight">Bạn không thể tham gia cuộc họp này</h1>
    <p class="text-slate-500">
      Chỉ những người được mời mới vào được, hoặc yêu cầu của bạn đã bị từ chối nhiều lần.
    </p>
    <HomeButton />
  </template>

  <template v-else>
    <h1 class="text-3xl font-extrabold tracking-tight">Bạn đã sẵn sàng tham gia?</h1>
    <div class="max-w-full text-lg [overflow-wrap:anywhere]">{{ meeting.title }}</div>

    <div class="flex flex-col items-center gap-2 text-sm text-slate-500">
      <div v-if="meeting.liveParticipants.length" class="flex -space-x-2">
        <UserAvatar
          v-for="person in meeting.liveParticipants"
          :key="person.userId"
          :user-id="person.userId"
          :name="person.fullName"
          :avatar="person.avatar"
          class="ring-2 ring-white"
        />
      </div>
      {{ people }}
    </div>

    <div v-if="meeting.recordingActive" class="flex items-center gap-2 text-sm text-red-700">
      <span class="h-2 w-2 rounded-full bg-red-500"></span>
      Cuộc họp này đang được ghi lại
    </div>
    <p v-if="meeting.alreadyInCall" class="text-sm text-slate-500">
      Bạn đang tham gia cuộc họp này trên một thiết bị khác
    </p>

    <LoadingButton
      size="lg"
      class="rounded-full px-8"
      :disabled="isWaiting"
      :loading="isJoining"
      @click="isAsking ? emit('ask') : emit('join')"
    >
      {{ buttonText }}
    </LoadingButton>

    <p v-if="isWaiting" role="status" class="text-sm text-slate-500">
      Đang chờ người tổ chức bắt đầu cuộc họp…
    </p>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import LoadingButton from '@/components/common/LoadingButton.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import type { IMeetingDetail } from '@/interfaces/meetings'

import HomeButton from '../components/HomeButton.vue'

const props = defineProps<{ meeting: IMeetingDetail; isJoining: boolean }>()
const emit = defineEmits<{ join: []; ask: [] }>()

const isWaiting = computed(() => props.meeting.joinMode === 'WAIT_FOR_HOST')
const isAsking = computed(() => props.meeting.joinMode === 'ASK')

const people = computed(() => {
  const { liveParticipants, liveParticipantCount } = props.meeting
  if (!liveParticipantCount) return 'Không có ai khác ở đây'

  const names = liveParticipants.slice(0, 2).map(({ fullName }) => fullName)
  const others = liveParticipantCount - names.length
  return others > 0
    ? `${names.join(', ')} và ${others} người khác đang tham gia`
    : `${names.join(' và ')} đang tham gia`
})

const buttonText = computed(() => {
  if (isAsking.value) return 'Yêu cầu tham gia'
  return props.meeting.alreadyInCall ? 'Chuyển sang thiết bị này' : 'Tham gia ngay'
})
</script>
