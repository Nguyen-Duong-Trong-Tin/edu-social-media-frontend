<template>
  <div
    class="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center gap-2 *:pointer-events-auto"
  >
    <div
      v-if="CONNECTION_MESSAGES[connectionState]"
      role="status"
      class="rounded-full bg-[#fdd663] px-4 py-2 text-sm font-medium text-[#202124]"
    >
      {{ CONNECTION_MESSAGES[connectionState] }}
    </div>
    <BreakoutBanner />
    <div
      v-if="screen.isOn"
      class="flex items-center gap-3 rounded-full bg-popover py-1.5 pl-4 pr-1.5 text-sm shadow-lg"
    >
      Bạn đang trình bày
      <Button class="rounded-full px-4" @click="toggleScreen">Dừng trình bày</Button>
    </div>
    <!-- The browser plays no sound before the user does something on the page -->
    <Button v-if="!canPlaySound" class="rounded-full px-4" @click="room.startAudio()">
      Nhấn để bật âm thanh
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ConnectionState, RoomEvent } from 'livekit-client'

import { Button } from '@/components/ui/button'

import { useMediaControls } from '../composables/useMediaControls'
import { useRoom, useRoomValue } from '../composables/useRoom'
import BreakoutBanner from './BreakoutBanner.vue'

const CONNECTION_MESSAGES: Partial<Record<ConnectionState, string>> = {
  [ConnectionState.Connecting]: 'Đang tham gia…',
  [ConnectionState.Reconnecting]: 'Đang kết nối lại…',
  [ConnectionState.SignalReconnecting]: 'Đang kết nối lại…',
}

// Messages at the top of the room
const room = useRoom()
const { screen, toggleScreen } = useMediaControls()
const connectionState = useRoomValue([RoomEvent.ConnectionStateChanged], ({ state }) => state)
const canPlaySound = useRoomValue(
  [RoomEvent.AudioPlaybackStatusChanged],
  ({ canPlaybackAudio }) => canPlaybackAudio,
)
</script>
