<template>
  <div class="relative h-full w-full">
    <div
      ref="box"
      class="flex h-full w-full flex-wrap content-center justify-center overflow-hidden"
      :style="{ gap: `${GAP}px` }"
    >
      <template v-if="width">
        <ParticipantTile
          v-for="tile in shownTiles"
          :key="getTileId(tile)"
          :participant="tile.participant"
          :source="tile.source"
          :style="tileSize"
        />
      </template>
    </div>

    <div
      v-if="pageCount > 1"
      class="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/70 px-2 py-1 text-sm text-white"
    >
      <button
        type="button"
        aria-label="Trang trước"
        class="disabled:opacity-40"
        :disabled="page === 1"
        @click="page--"
      >
        <ChevronLeft :size="20" aria-hidden="true" />
      </button>
      {{ page }}/{{ pageCount }}
      <button
        type="button"
        aria-label="Trang sau"
        class="disabled:opacity-40"
        :disabled="page === pageCount"
        @click="page++"
      >
        <ChevronRight :size="20" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { sortTrackReferences, updatePages } from '@livekit/components-core'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { useElementSize } from '@vueuse/core'
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'

import { getTileId } from '../../utils/tiles'
import type { Tile } from '../../utils/tiles'
import { useMeetingUi } from '../composables/useMeetingUi'
import ParticipantTile from './ParticipantTile.vue'

const GAP = 12
const RATIO = 16 / 9

// The biggest 16:9 tiles that fit
const fitTiles = (count: number, width: number, height: number) => {
  let best = 0
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns)
    const maxWidth = (width - GAP * (columns - 1)) / columns
    const maxHeight = (height - GAP * (rows - 1)) / rows
    best = Math.max(best, Math.min(maxWidth, maxHeight * RATIO))
  }
  return { width: Math.floor(best), height: Math.floor(best / RATIO) }
}

// Moves as few tiles as possible, so that nobody jumps around
const keepPlaces = (old: Tile[], sorted: Tile[], maxTiles: number) => {
  try {
    return updatePages(old, sorted, maxTiles)
  } catch {
    return sorted
  }
}

// Grid with pages. People who speak move to the first page
const props = defineProps<{ tiles: Tile[]; maxTiles: number }>()

const { pinnedId } = useMeetingUi()
const { width, height } = useElementSize(useTemplateRef('box'))

const ordered = shallowRef<Tile[]>([])
watch(
  [() => props.tiles, () => props.maxTiles] as const,
  ([tiles, maxTiles], [, oldMaxTiles]) => {
    const sorted = sortTrackReferences(tiles)
    ordered.value = maxTiles === oldMaxTiles ? keepPlaces(ordered.value, sorted, maxTiles) : sorted
  },
  { immediate: true },
)

const page = ref(1)
const pageCount = computed(() => Math.max(1, Math.ceil(ordered.value.length / props.maxTiles)))
watch(pageCount, (count) => {
  page.value = Math.min(page.value, count)
})

const shownTiles = computed(() => {
  const isPinned = (tile: Tile) => getTileId(tile) === pinnedId.value
  const pinnedFirst = [
    ...ordered.value.filter(isPinned),
    ...ordered.value.filter((tile) => !isPinned(tile)),
  ]
  return pinnedFirst.slice((page.value - 1) * props.maxTiles, page.value * props.maxTiles)
})

const tileSize = computed(() => {
  const size =
    props.tiles.length === 1
      ? { width: width.value, height: height.value }
      : fitTiles(shownTiles.value.length, width.value, height.value)
  return { width: `${size.width}px`, height: `${size.height}px` }
})
</script>
