<template>
  <div class="flex w-full min-w-0 flex-col gap-4">
    <div class="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#202124] text-white">
      <CameraPreview v-if="cameraTrack" :track="cameraTrack" />
      <div v-else class="absolute inset-0 flex items-center justify-center text-xl">
        {{ cameraState }}
      </div>

      <span
        class="absolute left-4 top-3 max-w-[80%] truncate text-sm font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.6)]"
      >
        {{ userName }}
      </span>

      <div class="absolute inset-x-0 bottom-4 flex justify-center gap-4">
        <PreviewButton
          :label="choices.micEnabled ? 'Tắt micrô' : 'Bật micrô'"
          :icon="choices.micEnabled ? Mic : MicOff"
          :is-off="!choices.micEnabled"
          @click="choices.micEnabled = !choices.micEnabled"
        />
        <PreviewButton
          :label="choices.cameraEnabled ? 'Tắt máy ảnh' : 'Bật máy ảnh'"
          :icon="choices.cameraEnabled ? Video : VideoOff"
          :is-off="!choices.cameraEnabled"
          @click="choices.cameraEnabled = !choices.cameraEnabled"
        />
      </div>
      <div class="absolute bottom-4 right-4">
        <PreviewButton
          :label="canUseEffects === false ? EFFECTS_UNSUPPORTED : 'Hiệu ứng'"
          :icon="Sparkles"
          :disabled="!canUseEffects"
          @click="isPickerOpen = true"
        />
      </div>
    </div>

    <BaseDialog v-model:open="isPickerOpen" title="Hiệu ứng">
      <EffectPicker :track="cameraTrack" :is-applying="isApplying" />
    </BaseDialog>

    <VolumeMeter :track="micTrack" />

    <p
      v-for="message in errors"
      :key="message"
      role="alert"
      class="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      <TriangleAlert :size="18" class="mt-px shrink-0 text-amber-500" aria-hidden="true" />
      {{ message }}
    </p>

    <div class="flex flex-wrap gap-2">
      <DeviceSelect v-model="choices.micId" label="Micrô" :icon="Mic" :devices="mics" />
      <DeviceSelect
        v-if="canChooseSpeaker"
        v-model="choices.speakerId"
        label="Loa"
        :icon="Volume2"
        :devices="speakers"
      />
      <DeviceSelect v-model="choices.cameraId" label="Máy ảnh" :icon="Video" :devices="cameras" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Mic, MicOff, Sparkles, TriangleAlert, Video, VideoOff, Volume2 } from '@lucide/vue'
import { computed, ref } from 'vue'

import BaseDialog from '@/components/common/BaseDialog.vue'

import CameraPreview from '../components/CameraPreview.vue'
import EffectPicker from '../components/EffectPicker.vue'
import {
  EFFECTS_UNSUPPORTED,
  useCameraEffect,
  useEffectsSupport,
} from '../composables/useCameraEffect'
import { canChooseSpeaker, useDeviceChoices } from '../composables/useDeviceChoices'
import { useDevices } from '../composables/useDevices'
import { useCameraPreview, useMicPreview } from '../composables/usePreviewTrack'
import { getDeviceErrorMessage } from '../utils/deviceError'
import DeviceSelect from './DeviceSelect.vue'
import PreviewButton from './PreviewButton.vue'
import VolumeMeter from './VolumeMeter.vue'

// Camera preview with the device settings, shown before entering the room
defineProps<{ userName: string }>()

const choices = useDeviceChoices()

const { track: micTrack, errorName: micError } = useMicPreview(
  () => choices.micEnabled,
  () => choices.micId,
)
const { track: cameraTrack, errorName: cameraError } = useCameraPreview(
  () => choices.cameraEnabled,
  () => choices.cameraId,
)
const isApplying = useCameraEffect(cameraTrack)
const canUseEffects = useEffectsSupport()
const isPickerOpen = ref(false)
const { mics, cameras, speakers } = useDevices(() => micTrack.value ?? cameraTrack.value)

const cameraState = computed(() => {
  if (!choices.cameraEnabled) return 'Máy ảnh đang tắt'
  return cameraError.value ? 'Không mở được máy ảnh' : 'Đang mở máy ảnh…'
})

const errors = computed(() => [
  ...(micError.value ? [getDeviceErrorMessage(micError.value, 'micrô')] : []),
  ...(cameraError.value ? [getDeviceErrorMessage(cameraError.value, 'máy ảnh')] : []),
])
</script>
