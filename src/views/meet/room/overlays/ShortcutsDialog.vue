<template>
  <BaseDialog
    :open="dialog === 'shortcuts'"
    title="Phím tắt"
    :width="440"
    @update:open="dialog = null"
  >
    <ul class="flex flex-col gap-3 text-sm">
      <li
        v-for="{ keys, description } in SHORTCUTS"
        :key="keys"
        class="flex items-center justify-between gap-4"
      >
        {{ description }}
        <kbd class="shrink-0 rounded bg-muted px-2 py-1 font-hanken">{{ keys }}</kbd>
      </li>
    </ul>
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import { useMeetingUi } from '../composables/useMeetingUi'
import { MOD_KEY } from '../composables/useShortcuts'

const SHORTCUTS = [
  { keys: `${MOD_KEY} + D`, description: 'Bật hoặc tắt micrô' },
  { keys: `${MOD_KEY} + E`, description: 'Bật hoặc tắt máy ảnh' },
  { keys: `${MOD_KEY} + Alt + H`, description: 'Giơ tay hoặc hạ tay' },
]

const { dialog } = useMeetingUi()
</script>
