<template>
  <li class="flex items-center gap-3 py-2">
    <UserAvatar :user-id="meta.userId" :name="meta.fullName" :avatar="meta.avatar" />
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-1.5 text-sm">
        <span class="truncate">{{ meta.fullName }}{{ participant.isLocal ? ' (Bạn)' : '' }}</span>
        <GuestTag v-if="meta.guest" />
      </div>
      <div v-if="ROLE_LABELS[meta.role]" class="text-xs text-muted-foreground">
        {{ ROLE_LABELS[meta.role] }}
      </div>
    </div>
    <HandBadge v-if="handRank" :rank="handRank" />
    <span class="flex h-6 w-6 shrink-0 items-center justify-center">
      <SoundWave v-if="isMicOn" :is-active="isSpeaking" />
      <MicOff v-else :size="16" role="img" aria-label="Micrô đang tắt" />
    </span>
    <ActionMenu v-if="canModerate" :actions="actions">
      <button
        type="button"
        :aria-label="`Tuỳ chọn cho ${meta.fullName}`"
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
      >
        <EllipsisVertical :size="18" aria-hidden="true" />
      </button>
    </ActionMenu>
    <ConfirmDialog
      v-model:open="isRemoving"
      :title="`Xoá ${meta.fullName} khỏi cuộc họp?`"
      description="Người này phải gửi yêu cầu nếu muốn tham gia lại."
      confirm-text="Xoá"
      dangerous
      :action="remove"
    />
  </li>
</template>

<script setup lang="ts">
import { EllipsisVertical, MicOff } from '@lucide/vue'
import { Track } from 'livekit-client'
import type { Participant } from 'livekit-client'
import { computed, ref } from 'vue'

import {
  addCoHostApi,
  lowerHandApi,
  muteGuestApi,
  muteParticipantApi,
  removeCoHostApi,
  removeGuestApi,
  removeParticipantApi,
} from '@/apis/meetings'
import ActionMenu from '@/components/common/ActionMenu.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import type { MeetingRole, MeetingTrackSource } from '@/interfaces/meetings'
import type { IMenuAction } from '@/interfaces/ui'
import { tryMeetingAction } from '@/utils/meetingAction'

import { getGuestId } from '../../utils/roomMetadata'
import { getTileId } from '../../utils/tiles'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import {
  useIsMicOn,
  useIsPresenting,
  useIsSpeaking,
  useParticipantMeta,
} from '../composables/useParticipant'
import { useRaisedHands } from '../composables/useRaisedHands'
import GuestTag from '../GuestTag.vue'
import HandBadge from '../HandBadge.vue'
import SoundWave from '../SoundWave.vue'

const ROLE_LABELS: Partial<Record<MeetingRole, string>> = {
  HOST: 'Người tổ chức',
  CO_HOST: 'Người đồng tổ chức',
}

const props = defineProps<{ participant: Participant }>()

const getParticipant = () => props.participant
const { code, pinnedId, togglePin } = useMeetingUi()
const { isHost, canModerate } = useMyRole()
const raisedHands = useRaisedHands()
const meta = useParticipantMeta(getParticipant)
const isMicOn = useIsMicOn(getParticipant)
const isSpeaking = useIsSpeaking(getParticipant)
const isPresenting = useIsPresenting(getParticipant)
const isRemoving = ref(false)

const tileId = computed(() =>
  getTileId({ participant: props.participant, source: Track.Source.Camera }),
)
// 0 without a raised hand
const handRank = computed(() => raisedHands.value.indexOf(props.participant.identity) + 1)

// Guests have no account but a request
const guestId = computed(() => getGuestId(props.participant.identity))

const mute = (source: MeetingTrackSource) =>
  tryMeetingAction(() =>
    meta.value.guest
      ? muteGuestApi(code, guestId.value, source)
      : muteParticipantApi(code, meta.value.userId, source),
  )

const remove = () =>
  tryMeetingAction(() =>
    meta.value.guest
      ? removeGuestApi(code, guestId.value)
      : removeParticipantApi(code, meta.value.userId),
  )

const actions = computed<IMenuAction[]>(() => {
  const { userId, role, guest } = meta.value
  const { isLocal } = props.participant
  const isCoHost = role === 'CO_HOST'
  // Same rules as the backend: co-hosts have no power over the host and each other's place
  const canControl = !isLocal && (isHost.value || role !== 'HOST')
  const canRemove = !isLocal && (isHost.value || role === 'PARTICIPANT')

  return [
    {
      label: pinnedId.value === tileId.value ? 'Bỏ ghim' : 'Ghim',
      onSelect: () => togglePin(tileId.value),
    },
    {
      label: 'Tắt tiếng',
      isHidden: !canControl || !isMicOn.value,
      onSelect: () => mute('MICROPHONE'),
    },
    {
      label: 'Dừng trình bày',
      isHidden: !canControl || !isPresenting.value,
      onSelect: () => mute('SCREEN_SHARE'),
    },
    {
      label: isCoHost ? 'Bỏ quyền đồng tổ chức' : 'Đặt làm người đồng tổ chức',
      isHidden: !isHost.value || isLocal || guest,
      onSelect: () =>
        tryMeetingAction(() =>
          isCoHost ? removeCoHostApi(code, userId) : addCoHostApi(code, userId),
        ),
    },
    {
      label: 'Hạ tay',
      isHidden: !handRank.value || !(isLocal || canControl),
      onSelect: () => tryMeetingAction(() => lowerHandApi(code, userId)),
    },
    {
      label: 'Xoá khỏi cuộc họp',
      isDangerous: true,
      isHidden: !canRemove,
      onSelect: () => {
        isRemoving.value = true
      },
    },
  ]
})
</script>
