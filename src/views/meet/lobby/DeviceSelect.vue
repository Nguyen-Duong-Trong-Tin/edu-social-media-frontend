<template>
  <div class="relative min-w-36 flex-1">
    <component
      :is="icon"
      :size="16"
      class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
      aria-hidden="true"
    />
    <SelectInput
      v-model="selectedId"
      :options="options"
      :aria-label="label"
      :disabled="!devices.length"
      class="[&>select]:pl-8"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'

import SelectInput from '@/components/common/SelectInput.vue'

const props = defineProps<{ label: string; icon: Component; devices: MediaDeviceInfo[] }>()
const deviceId = defineModel<string>({ required: true })

const options = computed(() =>
  props.devices.length
    ? props.devices.map((device, index) => ({
        value: device.deviceId,
        label: device.label || `${props.label} ${index + 1}`,
      }))
    : [{ value: '', label: props.label }],
)

const selectedId = computed({
  // The saved device may be unplugged; the browser then uses the first one
  get: () => {
    const isThere = props.devices.some((device) => device.deviceId === deviceId.value)
    return isThere ? deviceId.value : (props.devices[0]?.deviceId ?? '')
  },
  set: (id) => {
    deviceId.value = id
  },
})
</script>
