<template>
  <div class="flex flex-col gap-6 px-5 pb-5 text-sm">
    <p v-if="!canRecognizeSpeech" class="rounded-lg bg-[#fdd663] p-3 text-[#202124]">
      {{ NO_SPEECH_NOTICE }}
    </p>

    <section class="flex flex-col gap-3">
      <h3 class="text-base font-medium">Phụ đề</h3>
      <SwitchField
        label="Hiện phụ đề trên máy của tôi"
        :disabled="isBusy"
        :model-value="isOn"
        @update:model-value="toggleShown"
      />
      <SwitchField
        v-if="canModerate"
        label="Phụ đề cho cả cuộc họp"
        :disabled="isBusy"
        :model-value="isActive"
        @update:model-value="setActive"
      />
      <Button variant="link" class="self-start px-0" @click="dialog = 'settings'">
        Đổi cỡ chữ và ngôn ngữ bạn nói
      </Button>
    </section>

    <section class="flex flex-col gap-3">
      <h3 class="text-base font-medium">Bản chép lời</h3>
      <p class="text-foreground/80">
        Lưu lại lời nói của mọi người thành văn bản. Người đã tham dự xem và tải về được sau buổi
        họp.
      </p>
      <LoadingButton
        v-if="canModerate"
        size="lg"
        :variant="isTranscribing ? 'destructive' : 'default'"
        :loading="isBusy"
        @click="setTranscribing(!isTranscribing)"
      >
        {{ isTranscribing ? 'Dừng chép lời' : 'Bắt đầu chép lời' }}
      </LoadingButton>
      <p v-else class="text-muted-foreground">
        {{
          isTranscribing
            ? 'Cuộc họp đang được chép lời.'
            : 'Chỉ người tổ chức mới bật được bản chép lời.'
        }}
      </p>
    </section>

    <p class="text-xs text-muted-foreground">{{ PRIVACY_NOTICE }}</p>
  </div>
</template>

<script setup lang="ts">
import LoadingButton from '@/components/common/LoadingButton.vue'
import SwitchField from '@/components/common/SwitchField.vue'
import { Button } from '@/components/ui/button'

import { canRecognizeSpeech } from '../../utils/speechRecognition'
import { NO_SPEECH_NOTICE, PRIVACY_NOTICE, useCaptions } from '../composables/useCaptions'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'

const { dialog } = useMeetingUi()
const { canModerate } = useMyRole()
const { isActive, isOn, toggleShown, setActive, isTranscribing, setTranscribing, isBusy } =
  useCaptions()
</script>
