<template>
  <form class="flex w-full max-w-80 flex-col items-center gap-4" @submit.prevent="submit">
    <h1 class="text-3xl font-extrabold tracking-tight">Bạn tên là gì?</h1>
    <div class="max-w-full text-lg [overflow-wrap:anywhere]">{{ title }}</div>
    <Input
      v-model="name"
      aria-label="Tên của bạn"
      placeholder="Tên của bạn"
      autocomplete="name"
      :maxlength="MAX_LENGTH"
      class="h-10"
    />
    <Button type="submit" size="lg" class="rounded-full px-8" :disabled="!canAsk">
      Yêu cầu tham gia
    </Button>
    <p v-if="!isLive" role="status" class="text-sm text-slate-500">
      Đang chờ người tổ chức bắt đầu cuộc họp…
    </p>
    <router-link
      :to="getLoginUrl()"
      class="text-sm font-semibold text-blue-600 underline-offset-4 hover:underline"
    >
      Đăng nhập để tham gia bằng tài khoản
    </router-link>
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getLoginUrl } from '@/utils/session'

import { readGuestName, saveGuestName } from '../utils/guest'

const MIN_LENGTH = 2
const MAX_LENGTH = 50

const props = defineProps<{
  title: string
  // Nobody can let the guest in before the meeting starts
  isLive: boolean
}>()
const emit = defineEmits<{ ask: [name: string] }>()

const name = ref(readGuestName())
const canAsk = computed(() => props.isLive && name.value.trim().length >= MIN_LENGTH)

const submit = () => {
  if (!canAsk.value) return
  saveGuestName(name.value.trim())
  emit('ask', name.value.trim())
}
</script>
