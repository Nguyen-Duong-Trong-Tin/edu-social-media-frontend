<template>
  <div class="flex flex-col gap-5">
    <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#202124] text-white">
      <CameraPreview v-if="track" :track="track" />
      <div
        v-else
        class="absolute inset-0 flex items-center justify-center px-4 text-center text-sm"
      >
        Bật máy ảnh để xem trước hiệu ứng
      </div>
      <div v-if="isApplying" class="absolute inset-0 flex items-center justify-center bg-black/40">
        <LoadingSpinner />
      </div>
    </div>

    <section>
      <h3 class="mb-2 text-sm font-medium">Làm mờ</h3>
      <div class="grid grid-cols-3 gap-2">
        <EffectTile
          v-for="{ effect, icon } in BLUR_TILES"
          :key="effect.id"
          :effect="effect"
          :is-selected="effect === choices.effect"
          @click="choices.effect = effect"
        >
          <component :is="icon" :size="22" aria-hidden="true" />
        </EffectTile>
      </div>
    </section>

    <section>
      <h3 class="mb-2 text-sm font-medium">Phông nền</h3>
      <div class="grid grid-cols-3 gap-2">
        <EffectTile
          v-for="effect in imageEffects"
          :key="effect.id"
          :effect="effect"
          :is-selected="effect === choices.effect"
          @click="choices.effect = effect"
        />
        <button
          type="button"
          class="flex aspect-video flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-[#9aa0a6] text-[11px] leading-tight hover:bg-[#9aa0a6]/15"
          @click="input?.click()"
        >
          <ImagePlus :size="20" aria-hidden="true" />
          Tải ảnh của bạn lên
        </button>
      </div>
    </section>

    <input
      ref="input"
      type="file"
      accept="image/*"
      aria-label="Ảnh nền của bạn"
      class="hidden"
      @change="upload"
    />
    <p class="text-xs text-[#80868b]">
      Ảnh bạn tải lên chỉ dùng trên máy này và không được gửi lên máy chủ.
    </p>
  </div>
</template>

<script setup lang="ts">
import { Ban, Droplet, Droplets, ImagePlus } from '@lucide/vue'
import type { LocalVideoTrack } from 'livekit-client'
import { computed, shallowRef, useTemplateRef } from 'vue'
import { toast } from 'vue-sonner'

import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

import { useDeviceChoices } from '../composables/useDeviceChoices'
import {
  createUploadedEffect,
  IMAGE_EFFECTS,
  LIGHT_BLUR,
  NO_EFFECT,
  STRONG_BLUR,
} from '../utils/cameraEffects'
import CameraPreview from './CameraPreview.vue'
import EffectTile from './EffectTile.vue'

const BLUR_TILES = [
  { effect: NO_EFFECT, icon: Ban },
  { effect: LIGHT_BLUR, icon: Droplet },
  { effect: STRONG_BLUR, icon: Droplets },
]

// Preview and list of the camera effects, for the lobby and for the room
defineProps<{
  // Null while the camera is off
  track: LocalVideoTrack | null
  isApplying: boolean
}>()

const choices = useDeviceChoices()
const uploaded = shallowRef(choices.effect.id === 'upload' ? choices.effect : null)
const imageEffects = computed(() =>
  uploaded.value ? [...IMAGE_EFFECTS, uploaded.value] : IMAGE_EFFECTS,
)

const input = useTemplateRef('input')

const upload = async (event: Event) => {
  const field = event.target as HTMLInputElement
  const file = field.files?.[0]
  // Choosing the same file again must also be a change
  field.value = ''
  if (!file) return

  try {
    uploaded.value = await createUploadedEffect(file)
    choices.effect = uploaded.value
  } catch {
    toast.error('Không đọc được ảnh này, hãy chọn ảnh khác')
  }
}
</script>
