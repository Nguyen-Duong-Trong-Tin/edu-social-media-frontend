<template>
  <div
    class="flex w-[356px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-slate-100 bg-white p-4 font-hanken text-sm text-slate-800 shadow-lg"
  >
    <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="44" />
    <div class="min-w-0 flex-1 [overflow-wrap:anywhere]">
      <b>{{ user.fullName }}</b> {{ text }}
      <slot />
    </div>
    <Button
      variant="ghost"
      size="icon-xs"
      class="-mr-1.5 -mt-1.5 text-slate-400"
      aria-label="Đóng thông báo"
      @click="emit('closeToast')"
    >
      <X />
    </Button>
  </div>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { watch } from 'vue'

import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import type { IUserBrief } from '@/interfaces/users'

// Something that a person did, for toast.custom(). Give the toast an infinite duration: this one
// can change while the toast is shown
const props = withDefaults(
  defineProps<{
    user: Pick<IUserBrief, 'id' | 'fullName' | 'avatar'>
    // Continues the name
    text: string
    durationMs?: number
    // The pointer is on it
    isPaused?: boolean
  }>(),
  { durationMs: 10_000 },
)
const emit = defineEmits<{ closeToast: [] }>()

const { start, stop } = useTimeoutFn(
  () => emit('closeToast'),
  () => props.durationMs,
)
watch(
  () => [props.isPaused, props.durationMs],
  () => (props.isPaused ? stop() : start()),
)
</script>
