<template>
  <FormField v-slot="{ field }" :label="label">
    <SelectInput
      v-bind="field"
      :model-value="selectedId ?? ''"
      :options="devices.length ? devices : [{ value: '', label: 'Không có thiết bị nào' }]"
      :disabled="!devices.length"
      @update:model-value="select"
    />
  </FormField>
</template>

<script setup lang="ts">
import FormField from '@/components/common/FormField.vue'
import SelectInput from '@/components/common/SelectInput.vue'

import { useDeviceSelect } from '../composables/useDeviceSelect'
import type { DeviceName } from '../composables/useDeviceSelect'

const props = defineProps<{ label: string; device: DeviceName }>()

const { devices, selectedId, select } = useDeviceSelect(props.device)
</script>
