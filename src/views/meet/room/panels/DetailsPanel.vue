<template>
  <div class="flex flex-col gap-4 px-5 pb-5 text-sm">
    <div>
      <div class="text-base font-medium [overflow-wrap:anywhere]">{{ roomState.title }}</div>
      <div v-if="time" class="mt-1 text-muted-foreground">{{ time }}</div>
      <p
        v-if="meeting.description"
        class="mt-2 whitespace-pre-wrap text-foreground/80 [overflow-wrap:anywhere]"
      >
        {{ meeting.description }}
      </p>
    </div>
    <div>
      <div class="font-medium">Thông tin tham gia</div>
      <div class="mt-2 break-all">{{ buildJoinUrl(code) }}</div>
      <div class="mt-1 text-muted-foreground">Mã cuộc họp: {{ code }}</div>
    </div>
    <Button variant="link" class="self-start px-0" @click="copyJoinUrl(code)">
      <Copy />
      Sao chép thông tin tham gia
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Copy } from '@lucide/vue'
import dayjs from 'dayjs'

import { Button } from '@/components/ui/button'
import { buildJoinUrl, copyJoinUrl } from '@/utils/meetingCode'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useRoomState } from '../composables/useRoomState'

const { code, meeting } = useMeetingUi()
const roomState = useRoomState()

const formatTime = (date: string) => dayjs(date).format('HH:mm DD/MM/YYYY')
const { scheduledStartAt, scheduledEndAt } = meeting
const time =
  scheduledStartAt && scheduledEndAt
    ? `${formatTime(scheduledStartAt)} – ${formatTime(scheduledEndAt)}`
    : ''
</script>
