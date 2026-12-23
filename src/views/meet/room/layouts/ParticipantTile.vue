<template>
  <div
    class="group relative overflow-hidden rounded-xl bg-muted"
    :data-tile="tileId"
    :data-talking="isTalking"
  >
    <VideoTrack v-if="isScreen || isCameraOn" :participant="participant" :source="source" />
    <div v-else class="absolute inset-0 flex items-center justify-center">
      <div class="aspect-square h-[45%] max-h-32">
        <UserAvatar
          :user-id="meta.userId"
          :name="meta.fullName"
          :avatar="meta.avatar"
          size="100%"
        />
      </div>
    </div>

    <!-- Drawn over the video, which would hide a border of the tile itself -->
    <div
      v-if="isTalking"
      class="pointer-events-none absolute inset-0 rounded-xl border-[3px] border-primary"
    />

    <template v-if="!isScreen">
      <div
        class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/45"
      >
        <SoundWave v-if="isMicOn" :is-active="isTalking" />
        <MicOff v-else :size="15" role="img" aria-label="Micrô đang tắt" />
      </div>

      <div class="absolute left-2 top-2 flex gap-1.5">
        <HandBadge v-if="handRank" :rank="handRank" />
        <span
          v-if="isWeak"
          role="img"
          aria-label="Kết nối mạng yếu"
          title="Kết nối mạng yếu"
          class="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-[#fdd663]"
        >
          <WifiLow :size="16" aria-hidden="true" />
        </span>
      </div>

      <span
        v-if="reaction"
        :key="reaction.id"
        class="absolute bottom-2 right-3 animate-bounce text-3xl"
      >
        {{ reaction.emoji }}
      </span>
    </template>

    <div
      class="absolute bottom-2 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 text-sm font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.7)]"
    >
      <ScreenShare v-if="isScreen" :size="16" class="shrink-0" aria-hidden="true" />
      <Pin v-if="isPinned" :size="14" class="shrink-0" aria-hidden="true" />
      <span class="truncate">{{ label }}</span>
      <GuestTag v-if="meta.guest" />
    </div>

    <div
      class="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100"
    >
      <button
        type="button"
        :aria-label="`${pinLabel} ${label}`"
        :aria-pressed="isPinned"
        :title="pinLabel"
        class="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 outline-none hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-ring/50"
        @click="togglePin(tileId)"
      >
        <component :is="isPinned ? PinOff : Pin" :size="20" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MicOff, Pin, PinOff, ScreenShare, WifiLow } from '@lucide/vue'
import { ConnectionQuality, Track } from 'livekit-client'
import type { Participant } from 'livekit-client'
import { computed } from 'vue'

import UserAvatar from '@/components/common/UserAvatar.vue'

import { getTileId } from '../../utils/tiles'
import { useMeetingUi } from '../composables/useMeetingUi'
import {
  useConnectionQuality,
  useIsCameraOn,
  useIsMicOn,
  useIsSpeaking,
  useParticipantMeta,
} from '../composables/useParticipant'
import { useRaisedHands } from '../composables/useRaisedHands'
import { useReactions } from '../composables/useReactions'
import GuestTag from '../GuestTag.vue'
import HandBadge from '../HandBadge.vue'
import SoundWave from '../SoundWave.vue'
import VideoTrack from './VideoTrack.vue'

// A person, or the screen they share
const props = defineProps<{ participant: Participant; source: Track.Source }>()

const getParticipant = () => props.participant
const { pinnedId, togglePin } = useMeetingUi()
const { reactions } = useReactions()
const raisedHands = useRaisedHands()
const meta = useParticipantMeta(getParticipant)
const isMicOn = useIsMicOn(getParticipant)
const isCameraOn = useIsCameraOn(getParticipant)
const isSpeaking = useIsSpeaking(getParticipant)
const quality = useConnectionQuality(getParticipant)

const tileId = computed(() => getTileId(props))
const isScreen = computed(() => props.source === Track.Source.ScreenShare)
const isTalking = computed(() => isSpeaking.value && isMicOn.value && !isScreen.value)
const isWeak = computed(() =>
  [ConnectionQuality.Poor, ConnectionQuality.Lost].includes(quality.value),
)
// 0 without a raised hand
const handRank = computed(() => raisedHands.value.indexOf(props.participant.identity) + 1)
const reaction = computed(() =>
  reactions.value.filter(({ identity }) => identity === props.participant.identity).at(-1),
)

const label = computed(() => {
  const { isLocal } = props.participant
  const { fullName, role } = meta.value
  if (isScreen.value) return isLocal ? 'Màn hình của bạn' : `Màn hình của ${fullName}`
  const name = isLocal ? 'Bạn' : fullName
  return role === 'HOST' ? `${name} (Người tổ chức)` : name
})

const isPinned = computed(() => pinnedId.value === tileId.value)
const pinLabel = computed(() => (isPinned.value ? 'Bỏ ghim' : 'Ghim'))
</script>
