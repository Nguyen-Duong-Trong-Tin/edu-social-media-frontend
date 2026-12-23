<template>
  <template v-if="mainTile">
    <ParticipantTile
      v-if="layout.mode === 'SPOTLIGHT'"
      :participant="mainTile.participant"
      :source="mainTile.source"
      class="h-full w-full"
    />
    <div
      v-else-if="hasMainTile && tiles.length > 1"
      class="grid h-full w-full gap-3"
      :class="
        isMobile ? 'grid-rows-[minmax(0,1fr)_7rem]' : 'grid-cols-[minmax(0,1fr)_minmax(180px,18%)]'
      "
    >
      <ParticipantTile
        :participant="mainTile.participant"
        :source="mainTile.source"
        class="h-full w-full"
      />
      <TileGrid
        :tiles="tiles.filter((tile) => tile !== mainTile)"
        :max-tiles="isMobile ? MOBILE_STRIP_TILES : STRIP_TILES"
      />
    </div>
    <TileGrid v-else :tiles="tiles" :max-tiles="maxTiles" />
  </template>
</template>

<script setup lang="ts">
import { RoomEvent } from 'livekit-client'
import { computed, ref } from 'vue'

import { getTileId, hasVideo, isScreenShare } from '../../utils/tiles'
import type { Tile } from '../../utils/tiles'
import { useIsMobile } from '../composables/useIsMobile'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useTiles } from '../composables/useParticipants'
import { useRoomEvent } from '../composables/useRoom'
import ParticipantTile from './ParticipantTile.vue'
import TileGrid from './TileGrid.vue'

const AUTO_MAX_TILES = 16
const MOBILE_MAX_TILES = 4
// Tiles next to the main one
const STRIP_TILES = 6
const MOBILE_STRIP_TILES = 3

const isMobile = useIsMobile()
const { layout, pinnedId } = useMeetingUi()
const allTiles = useTiles()

const isPinned = (tile: Tile) => getTileId(tile) === pinnedId.value

const tiles = computed(() => {
  const { showSelf, hideWithoutVideo } = layout.value
  const visible = allTiles.value.filter((tile) => {
    if (isScreenShare(tile) || isPinned(tile)) return true
    if (!showSelf && tile.participant.isLocal) return false
    return !hideWithoutVideo || hasVideo(tile)
  })
  // An empty room is worse than a hidden tile
  return visible.length ? visible : allTiles.value
})

// The last other person who spoke, so that the main tile does not jump back in a pause
const speaker = ref<string>()
useRoomEvent(RoomEvent.ActiveSpeakersChanged, (speakers) => {
  speaker.value = speakers.find(({ isLocal }) => !isLocal)?.identity ?? speaker.value
})

const mainTile = computed(
  () =>
    tiles.value.find(isPinned) ??
    tiles.value.find((tile) => isScreenShare(tile) && !tile.participant.isLocal) ??
    tiles.value.find(isScreenShare) ??
    tiles.value.find(({ participant }) => participant.identity === speaker.value) ??
    tiles.value.find(({ participant }) => !participant.isLocal) ??
    tiles.value[0],
)

const hasMainTile = computed(() => {
  const { mode } = layout.value
  if (mode !== 'AUTO' || !mainTile.value) return mode === 'SIDEBAR'
  return isPinned(mainTile.value) || isScreenShare(mainTile.value)
})

const maxTiles = computed(() => {
  if (isMobile.value) return MOBILE_MAX_TILES
  return layout.value.mode === 'TILED' ? layout.value.maxTiles : AUTO_MAX_TILES
})
</script>
