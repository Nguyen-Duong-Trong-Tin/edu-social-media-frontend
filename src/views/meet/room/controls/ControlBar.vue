<template>
  <footer class="grid h-20 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 px-4">
    <div class="hidden min-w-0 items-center gap-3 font-medium md:flex">
      <RoomClock />
      <span class="h-4 w-px bg-border" />
      <span class="truncate">{{ code }}</span>
    </div>

    <div class="col-start-2 flex items-center gap-2 md:gap-3">
      <div class="flex items-center">
        <DeviceMenuButton v-if="!isMobile" label="Chọn micrô" device="mic" />
        <ControlButton
          :label="getDeviceLabel('micrô', mic)"
          :icon="mic.isOn ? Mic : MicOff"
          :is-off="!mic.isOn"
          :disabled="mic.isLocked && !mic.isOn"
          @click="toggleMic"
        />
      </div>
      <div class="flex items-center">
        <DeviceMenuButton v-if="!isMobile" label="Chọn máy ảnh" device="camera" />
        <ControlButton
          :label="getDeviceLabel('máy ảnh', camera)"
          :icon="camera.isOn ? Video : VideoOff"
          :is-off="!camera.isOn"
          :disabled="camera.isLocked && !camera.isOn"
          @click="toggleCamera"
        />
      </div>
      <template v-if="!isMobile">
        <ControlButton
          v-if="!breakout"
          :label="captionsLabel"
          :icon="Captions"
          :is-active="areCaptionsOn"
          @click="toggleCaptions"
        />
        <ControlButton
          v-if="canReact"
          label="Gửi biểu tượng cảm xúc"
          :icon="Smile"
          :is-active="isBarOpen"
          @click="isBarOpen = !isBarOpen"
        />
        <ControlButton
          v-if="canPresent"
          :label="presentLabel"
          :icon="screen.isOn ? ScreenShareOff : ScreenShare"
          :is-active="screen.isOn"
          :disabled="screen.isLocked && !screen.isOn"
          @click="toggleScreen"
        />
        <ControlButton
          v-if="canRaiseHand"
          :label="handLabel"
          :icon="Hand"
          :is-active="isHandRaised"
          @click="toggleHand"
        />
      </template>
      <ActionMenu :actions="moreActions" side="top" align="center">
        <ControlButton label="Tuỳ chọn khác" :icon="EllipsisVertical" />
      </ActionMenu>
      <LeaveButton />
    </div>

    <div class="hidden justify-end gap-0.5 md:flex">
      <ControlButton
        v-for="{ name, ...button } in panelButtons"
        :key="name"
        v-bind="button"
        plain
        :is-active="panel === name"
        @click="togglePanel(name)"
      />
    </div>
  </footer>
</template>

<script setup lang="ts">
import {
  Captions,
  CircleDot,
  EllipsisVertical,
  Hand,
  Info,
  Keyboard,
  LayoutDashboard,
  MessageSquareText,
  Mic,
  MicOff,
  ScreenShare,
  ScreenShareOff,
  Settings,
  Shapes,
  ShieldCheck,
  Smile,
  Sparkles,
  Split,
  Users,
  Video,
  VideoOff,
} from '@lucide/vue'
import { computed } from 'vue'
import type { Component } from 'vue'

import ActionMenu from '@/components/common/ActionMenu.vue'
import type { IMenuAction } from '@/interfaces/ui'

import { EFFECTS_UNSUPPORTED, useEffectsSupport } from '../../composables/useCameraEffect'
import { useActivities } from '../composables/useActivities'
import { useCaptions } from '../composables/useCaptions'
import { useChat } from '../composables/useChat'
import { useHand } from '../composables/useHand'
import { useIsMobile } from '../composables/useIsMobile'
import { canPresent, useMediaControls } from '../composables/useMediaControls'
import { useMeetingUi } from '../composables/useMeetingUi'
import type { PanelName } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import { useParticipants } from '../composables/useParticipants'
import { useReactions } from '../composables/useReactions'
import { useRecording } from '../composables/useRecording'
import { useShortcuts } from '../composables/useShortcuts'
import ControlButton from './ControlButton.vue'
import DeviceMenuButton from './DeviceMenuButton.vue'
import LeaveButton from './LeaveButton.vue'
import RoomClock from './RoomClock.vue'

interface IPanelButton {
  name: PanelName
  label: string
  icon: Component
  badge?: number
}

const isMobile = useIsMobile()
const { code, breakout, isGuest, panel, togglePanel, dialog } = useMeetingUi()
const { canModerate, isOrganizer } = useMyRole()
const { mic, camera, screen, toggleMic, toggleCamera, toggleScreen } = useMediaControls()
const { isOn: areCaptionsOn, toggleShown: toggleCaptions } = useCaptions()
const { isBarOpen, canReact } = useReactions()
const { isRaised: isHandRaised, toggleHand } = useHand()
const { isRecording } = useRecording()
const { unread } = useChat()
const { newPolls, newQuestions } = useActivities()
const participants = useParticipants()
const canUseEffects = useEffectsSupport()

// Hands are raised in the main room only, with an account
const canRaiseHand = !breakout && !isGuest

useShortcuts([
  { code: 'KeyD', action: toggleMic },
  { code: 'KeyE', action: toggleCamera },
  ...(canRaiseHand ? [{ code: 'KeyH', alt: true, action: toggleHand }] : []),
])

const getDeviceLabel = (name: string, { isOn, isLocked }: { isOn: boolean; isLocked: boolean }) => {
  if (isOn) return `Tắt ${name}`
  return isLocked ? `Người tổ chức đã tắt ${name} của mọi người` : `Bật ${name}`
}
const captionsLabel = computed(() => (areCaptionsOn.value ? 'Tắt phụ đề' : 'Bật phụ đề'))
const handLabel = computed(() => (isHandRaised.value ? 'Hạ tay' : 'Giơ tay'))
const presentLabel = computed(() => {
  if (screen.isOn) return 'Dừng trình bày'
  return screen.isLocked ? 'Người tổ chức đã tắt tính năng chia sẻ màn hình' : 'Trình bày ngay'
})

const panelButtons = computed(() => {
  const buttons: IPanelButton[] = [
    { name: 'details', label: 'Chi tiết cuộc họp', icon: Info },
    { name: 'people', label: 'Mọi người', icon: Users, badge: participants.value.length },
  ]
  // Chat, polls and the like belong to the main room and need an account
  if (!breakout && !isGuest) {
    buttons.push(
      {
        name: 'chat',
        label: 'Trò chuyện với mọi người',
        icon: MessageSquareText,
        badge: unread.value,
      },
      {
        name: 'activities',
        label: 'Hoạt động',
        icon: Shapes,
        badge: newPolls.value + newQuestions.value,
      },
    )
  } else if (breakout && isOrganizer.value) {
    buttons.push({ name: 'breakouts', label: 'Phòng nhóm nhỏ', icon: Split })
  }
  if (canModerate.value) {
    buttons.push({ name: 'host', label: 'Điều khiển của người tổ chức', icon: ShieldCheck })
  }
  return buttons
})

// What has no button of its own on a small screen
const mobileActions = computed<IMenuAction[]>(() => [
  { label: handLabel.value, icon: Hand, isHidden: !canRaiseHand, onSelect: toggleHand },
  { label: captionsLabel.value, icon: Captions, isHidden: !!breakout, onSelect: toggleCaptions },
  {
    label: 'Biểu tượng cảm xúc',
    icon: Smile,
    isHidden: !canReact.value,
    onSelect: () => {
      isBarOpen.value = !isBarOpen.value
    },
  },
  ...panelButtons.value.map(({ name, label, icon, badge }) => ({
    label: badge ? `${label} (${badge})` : label,
    icon,
    onSelect: () => togglePanel(name),
  })),
])

const moreActions = computed<IMenuAction[]>(() => {
  const actions: IMenuAction[] = [
    {
      label: 'Thay đổi bố cục',
      icon: LayoutDashboard,
      onSelect: () => {
        dialog.value = 'layout'
      },
    },
    {
      label: 'Áp dụng hiệu ứng hình ảnh',
      icon: Sparkles,
      isDisabled: !canUseEffects.value,
      hint: canUseEffects.value === false ? EFFECTS_UNSUPPORTED : undefined,
      onSelect: () => {
        panel.value = 'effects'
      },
    },
    {
      label: 'Cài đặt',
      icon: Settings,
      onSelect: () => {
        dialog.value = 'settings'
      },
    },
    {
      label: 'Phím tắt',
      icon: Keyboard,
      onSelect: () => {
        dialog.value = 'shortcuts'
      },
    },
  ]
  if (canModerate.value) {
    actions.unshift({
      label: isRecording.value ? 'Dừng ghi cuộc họp' : 'Ghi lại cuộc họp',
      icon: CircleDot,
      onSelect: () => {
        panel.value = 'recording'
      },
    })
  }
  if (!isMobile.value) return actions
  return [
    ...mobileActions.value,
    ...actions.map((action, index) => ({ ...action, isSeparated: index === 0 })),
  ]
})
</script>
