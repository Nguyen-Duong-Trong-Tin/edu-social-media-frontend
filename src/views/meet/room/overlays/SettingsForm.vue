<template>
  <div class="flex flex-col gap-4">
    <DeviceField label="Micrô" device="mic" />
    <SwitchField
      label="Lọc tiếng ồn"
      :model-value="choices.audio.noiseSuppression"
      @update:model-value="setAudio({ noiseSuppression: $event })"
    />
    <SwitchField
      label="Khử tiếng vọng"
      :model-value="choices.audio.echoCancellation"
      @update:model-value="setAudio({ echoCancellation: $event })"
    />
    <DeviceField v-if="canChooseSpeaker" label="Loa" device="speaker" />
    <DeviceField label="Máy ảnh" device="camera" />
    <FormField v-slot="{ field }" label="Chất lượng video gửi đi">
      <SelectInput
        v-bind="field"
        :model-value="sendQuality"
        :options="QUALITIES"
        @update:model-value="setSendQuality"
      />
    </FormField>
    <FormField v-slot="{ field }" label="Chất lượng video nhận về">
      <SelectInput
        v-bind="field"
        :model-value="receiveQuality"
        :options="QUALITIES"
        @update:model-value="changeReceiveQuality"
      />
    </FormField>
    <FormField v-slot="{ field }" label="Ngôn ngữ bạn nói (cho phụ đề)">
      <SelectInput v-bind="field" v-model="prefs.lang" :options="CAPTION_LANGS" />
    </FormField>
    <FormField v-slot="{ field }" label="Cỡ chữ phụ đề">
      <SelectInput v-bind="field" v-model="prefs.size" :options="CAPTION_SIZES" />
    </FormField>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'

import FormField from '@/components/common/FormField.vue'
import SelectInput from '@/components/common/SelectInput.vue'
import SwitchField from '@/components/common/SwitchField.vue'

import { canChooseSpeaker, useDeviceChoices } from '../../composables/useDeviceChoices'
import type { IAudioProcessing } from '../../composables/useDeviceChoices'
import type { QualityChoice } from '../../utils/videoQuality'
import { CAPTION_LANGS, CAPTION_SIZES, useCaptions } from '../composables/useCaptions'
import { useMediaSettings } from '../composables/useMediaSettings'
import DeviceField from './DeviceField.vue'

const QUALITIES: { value: QualityChoice; label: string }[] = [
  { value: 'AUTO', label: 'Tự động' },
  { value: 'HD', label: 'HD 720p' },
  { value: 'SD', label: 'SD 360p' },
]

const choices = useDeviceChoices()
const { prefs } = useCaptions()
const { sendQuality, receiveQuality, changeAudio, changeSendQuality, changeReceiveQuality } =
  useMediaSettings()

const setAudio = (changes: Partial<IAudioProcessing>) =>
  changeAudio(changes).catch(() => toast.error('Không đổi được cài đặt micrô'))

const setSendQuality = (choice: QualityChoice) =>
  changeSendQuality(choice).catch(() => toast.error('Không đổi được chất lượng video'))
</script>
