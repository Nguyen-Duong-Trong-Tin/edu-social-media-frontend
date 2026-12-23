<template>
  <BaseDialog
    :open="dialog === 'layout'"
    title="Thay đổi bố cục"
    :width="440"
    @update:open="dialog = null"
  >
    <div class="flex flex-col gap-4">
      <RadioList v-model="layout.mode" label="Bố cục" :options="MODES" />
      <label v-if="layout.mode === 'TILED'" class="text-sm">
        Số ô tối đa: {{ layout.maxTiles }}
        <input
          v-model.number="layout.maxTiles"
          type="range"
          :min="MIN_TILES"
          :max="MAX_TILES"
          class="mt-1.5 block w-full accent-primary"
        />
      </label>
      <SwitchField v-model="layout.hideWithoutVideo" label="Ẩn ô không có video" class="mt-1" />
      <SwitchField v-model="layout.showSelf" label="Hiển thị chính mình" />
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'
import RadioList from '@/components/common/RadioList.vue'
import SwitchField from '@/components/common/SwitchField.vue'

import { useMeetingUi } from '../composables/useMeetingUi'
import type { LayoutMode } from '../composables/useMeetingUi'

const MIN_TILES = 6
const MAX_TILES = 49

const MODES: { value: LayoutMode; label: string; description: string }[] = [
  {
    value: 'AUTO',
    label: 'Tự động',
    description: 'Ưu tiên người trình bày và người đang nói',
  },
  { value: 'TILED', label: 'Xếp kề', description: 'Mọi người có ô bằng nhau' },
  {
    value: 'SPOTLIGHT',
    label: 'Tiêu điểm',
    description: 'Chỉ hiện người đang nói hoặc người được ghim',
  },
  {
    value: 'SIDEBAR',
    label: 'Thanh bên',
    description: 'Một người hiện lớn, những người khác ở bên cạnh',
  },
]

const { dialog, layout } = useMeetingUi()
</script>
