<template>
  <!-- Always dark, whatever the rest of the page looks like -->
  <div
    ref="root"
    class="dark meeting-room flex h-dvh flex-col overflow-hidden bg-background font-hanken text-foreground"
    data-room
  >
    <div class="flex min-h-0 flex-1 gap-4 px-4 pt-4">
      <main class="relative min-w-0 flex-1">
        <StatusBadges />
        <RoomBanners />
        <RoomLayout />
        <CaptionsOverlay />
        <FlyingReactions />
        <OutgoingCall :callees="callees" />
      </main>
      <SidePanel />
    </div>
    <ReactionBar />
    <ControlBar />

    <MeetingReadyCard v-if="isReadyCardShown" @close="isReadyCardShown = false" />
    <ChatPreview />
    <InviteDialog />
    <LayoutDialog />
    <SettingsDialog />
    <ShortcutsDialog />
    <RecordingConsent />
    <BreakoutMoveDialog />
  </div>
</template>

<script setup lang="ts">
import type { DisconnectReason, VideoCaptureOptions } from 'livekit-client'
import { ref, useTemplateRef } from 'vue'

import { providePortalTarget } from '@/composables/usePortalTarget'
import type { IBreakoutTarget, ICallee, IMeetingDetail, IMeetingJoin } from '@/interfaces/meetings'
import { hasHostRights } from '@/utils/meetingAccess'

import { useDeviceChoices } from '../composables/useDeviceChoices'
import type { IMediaState, SwitchRoom } from '../utils/breakouts'
import { provideActivities } from './composables/useActivities'
import { provideBreakouts } from './composables/useBreakouts'
import { provideCaptions } from './composables/useCaptions'
import { provideChat } from './composables/useChat'
import { useJoinRequestNotice } from './composables/useJoinRequestNotice'
import { provideJoinRequests } from './composables/useJoinRequests'
import { provideMediaControls } from './composables/useMediaControls'
import { useReceiveQualityLimit } from './composables/useMediaSettings'
import { provideMeetingUi } from './composables/useMeetingUi'
import { provideMyCamera } from './composables/useMyCamera'
import { provideMyRole } from './composables/useMyRole'
import { provideRaisedHands } from './composables/useRaisedHands'
import { provideReactions } from './composables/useReactions'
import { provideRecording } from './composables/useRecording'
import { provideRoom } from './composables/useRoom'
import { createRoom, useRoomConnection } from './composables/useRoomConnection'
import { useRoomSounds } from './composables/useRoomSounds'
import { provideRoomState } from './composables/useRoomState'
import ControlBar from './controls/ControlBar.vue'
import RoomLayout from './layouts/RoomLayout.vue'
import BreakoutMoveDialog from './overlays/BreakoutMoveDialog.vue'
import CaptionsOverlay from './overlays/CaptionsOverlay.vue'
import ChatPreview from './overlays/ChatPreview.vue'
import FlyingReactions from './overlays/FlyingReactions.vue'
import InviteDialog from './overlays/InviteDialog.vue'
import LayoutDialog from './overlays/LayoutDialog.vue'
import MeetingReadyCard from './overlays/MeetingReadyCard.vue'
import OutgoingCall from './overlays/OutgoingCall.vue'
import ReactionBar from './overlays/ReactionBar.vue'
import RecordingConsent from './overlays/RecordingConsent.vue'
import RoomBanners from './overlays/RoomBanners.vue'
import SettingsDialog from './overlays/SettingsDialog.vue'
import ShortcutsDialog from './overlays/ShortcutsDialog.vue'
import StatusBadges from './overlays/StatusBadges.vue'
import SidePanel from './panels/SidePanel.vue'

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
const isReadyCardShown = ref(props.isInstant)

providePortalTarget(useTemplateRef<HTMLElement>('root'))

provideRoom(createRoom(choices, props.effectProcessor))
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

// Each may use the ones before it
provideMeetingUi(props)
provideRoomState()
provideMyRole()
provideJoinRequests()
provideChat()
provideRaisedHands()
provideReactions()
provideRecording()
provideMyCamera()
provideCaptions()
provideActivities()
provideBreakouts(props.switchRoom)
provideMediaControls()

useReceiveQualityLimit()
useRoomSounds()
useJoinRequestNotice()
</script>
