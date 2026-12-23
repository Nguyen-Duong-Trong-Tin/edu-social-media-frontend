<template>
  <ActionMenu :actions="actions" side="top" align="center">
    <button
      type="button"
      :aria-label="label"
      :title="label"
      class="-mr-1.5 flex h-11 w-8 items-center justify-center rounded-l-full bg-muted/60 pr-1.5 outline-none hover:bg-[#4a4e52] focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ChevronUp :size="16" aria-hidden="true" />
    </button>
  </ActionMenu>
</template>

<script setup lang="ts">
import { ChevronUp } from '@lucide/vue'
import { computed } from 'vue'

import ActionMenu from '@/components/common/ActionMenu.vue'
import type { IMenuAction } from '@/interfaces/ui'

import { useDeviceSelect } from '../composables/useDeviceSelect'
import type { DeviceName } from '../composables/useDeviceSelect'

// Small arrow next to the buttons of the microphone and the camera
const props = defineProps<{ label: string; device: DeviceName }>()

const { devices, selectedId, select } = useDeviceSelect(props.device)

const actions = computed<IMenuAction[]>(() =>
  devices.value.length
    ? devices.value.map(({ value, label }) => ({
        label,
        isSelected: value === selectedId.value,
        onSelect: () => select(value),
      }))
    : [{ label: 'Không có thiết bị nào', isDisabled: true, onSelect: () => {} }],
)
</script>
