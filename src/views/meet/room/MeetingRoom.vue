<template>
  <div
    class="dark meeting-room flex h-dvh flex-col bg-background font-hanken text-foreground"
    data-room
  >
    <button type="button" @click="room.disconnect()">Rời khỏi cuộc gọi</button>
    <video></video>
  </div>
</template>

<script setup lang="ts">
import type { DisconnectReason, VideoCaptureOptions } from 'livekit-client'

import type { IBreakoutTarget, ICallee, IMeetingDetail, IMeetingJoin } from '@/interfaces/meetings'
import { hasHostRights } from '@/utils/meetingAccess'

import { useDeviceChoices } from '../composables/useDeviceChoices'
import type { IMediaState, SwitchRoom } from '../utils/breakouts'
import { provideRoom } from './composables/useRoom'
import { createRoom, useRoomConnection } from './composables/useRoomConnection'

const props = defineProps<{
  meeting: IMeetingDetail
  join: IMeetingJoin
  // The breakout room to be in, or null for the main room
  breakout: IBreakoutTarget | null
  // Devices that were on in the room before this one. Without it the choices count
  media?: IMediaState
  // Effect of the camera, ready before it starts so nobody sees it without
  effectProcessor?: VideoCaptureOptions['processor']
  // The user has just created this meeting to start it right away
  isInstant: boolean
  // People to call as soon as the room opens
  callees: ICallee[]
  switchRoom: SwitchRoom
}>()
const emit = defineEmits<{ left: [reason?: DisconnectReason] }>()

const choices = useDeviceChoices()
const isHost = hasHostRights(props.join.role)

const room = provideRoom(createRoom(choices, props.effectProcessor))
useRoomConnection({
  join: props.join,
  choices,
  // The choices change during the call, but only the ones made in the lobby start the devices
  media: {
    mic: (props.media?.mic ?? choices.micEnabled) && (props.meeting.allowMicrophone || isHost),
    camera: (props.media?.camera ?? choices.cameraEnabled) && (props.meeting.allowCamera || isHost),
  },
  onLeft: (reason) => emit('left', reason),
})
</script>
