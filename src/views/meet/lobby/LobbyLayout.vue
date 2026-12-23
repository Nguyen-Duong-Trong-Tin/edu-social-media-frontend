<template>
  <div class="flex min-h-screen flex-col bg-white font-hanken text-slate-900">
    <header class="flex items-center justify-between gap-4 px-5 py-4">
      <router-link
        to="/meet"
        class="flex items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-blue-700"
      >
        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Video :size="20" aria-hidden="true" />
        </span>
        EduMeet
      </router-link>
      <div v-if="user" class="flex min-w-0 items-center gap-3 text-sm">
        <span class="hidden truncate sm:block">{{ user.email }}</span>
        <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="36" />
      </div>
    </header>

    <main
      class="mx-auto grid w-full max-w-6xl flex-1 content-start items-center gap-10 px-5 pb-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:content-center lg:gap-14"
    >
      <PreviewPanel :user-name="user?.fullName ?? 'Bạn'" />
      <div class="flex min-w-0 flex-col items-center gap-4 text-center"><slot /></div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { Video } from '@lucide/vue'

import UserAvatar from '@/components/common/UserAvatar.vue'
import type { IUser } from '@/interfaces/users'

import PreviewPanel from './PreviewPanel.vue'

// The camera preview stays open on the left while the right side changes
defineProps<{ user: IUser | null }>()
</script>
