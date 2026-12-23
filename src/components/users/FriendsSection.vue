<template>
  <section
    aria-label="Bạn bè"
    class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
  >
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">Bạn bè</h2>
        <p class="mt-0.5 flex flex-wrap gap-x-3 text-sm text-slate-500">
          <span>{{ profile.friendCount }} người bạn</span>
          <button
            v-if="profile.relationship.status !== 'SELF' && profile.mutualFriendCount"
            type="button"
            class="font-semibold text-blue-600 hover:underline"
            @click="openList('mutual')"
          >
            {{ profile.mutualFriendCount }} bạn chung
          </button>
        </p>
      </div>
      <button
        v-if="friends?.length"
        type="button"
        class="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50/50"
        @click="openList('all')"
      >
        Xem tất cả bạn bè
      </button>
    </div>

    <p v-if="hasFailed" class="text-sm text-slate-500">Không tải được danh sách bạn bè.</p>
    <LoadingSpinner v-else-if="!friends" class="py-6" />
    <EmptyState v-else-if="!friends.length" text="Chưa có bạn bè nào" />
    <ul v-else class="grid grid-cols-3 gap-x-2 gap-y-4">
      <li v-for="{ user } in friends" :key="user.id" class="min-w-0">
        <router-link
          :to="`/profile/${user.slug}`"
          class="flex flex-col items-center gap-2 rounded-lg p-2 transition-colors hover:bg-slate-50"
        >
          <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="72" />
          <span class="w-full truncate text-center text-xs font-bold text-slate-800">
            {{ user.fullName }}
          </span>
        </router-link>
      </li>
    </ul>

    <FriendListDialog v-model:open="isListOpen" :user-id="profile.id" :kind="listKind" />
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import type { IFriend, IUserProfile } from '@/interfaces/friends'

import FriendListDialog from './FriendListDialog.vue'

// The first friends of someone, and the way to all of them
defineProps<{
  profile: IUserProfile
  // Null while they are loading
  friends: IFriend[] | null
  hasFailed: boolean
}>()

const isListOpen = ref(false)
const listKind = ref<'all' | 'mutual'>('all')

const openList = (kind: 'all' | 'mutual') => {
  listKind.value = kind
  isListOpen.value = true
}
</script>
