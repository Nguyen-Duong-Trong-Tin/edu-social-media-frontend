<template>
  <section aria-label="Gọi" class="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <h2 class="mb-3 font-bold text-slate-900">Gọi</h2>
    <div class="flex flex-wrap items-start gap-2">
      <div class="min-w-60 flex-1">
        <UserSelect
          v-model="users"
          label="Người cần gọi"
          placeholder="Nhập tên hoặc email người cần gọi"
        />
      </div>
      <LoadingButton
        class="px-4"
        :disabled="!users.length"
        :loading="isStarting"
        @click="startCall(users)"
      >
        <template #icon><Video /></template>
        Gọi video
      </LoadingButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Video } from '@lucide/vue'
import { ref } from 'vue'

import LoadingButton from '@/components/common/LoadingButton.vue'
import { useStartCall } from '@/composables/useStartCall'
import type { ICallee } from '@/interfaces/meetings'

import UserSelect from './UserSelect.vue'

// Calls people directly, without a meeting to share first
const users = ref<ICallee[]>([])
const { startCall, isStarting } = useStartCall()
</script>
