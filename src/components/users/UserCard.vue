<template>
  <article
    :aria-label="user.fullName"
    class="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
  >
    <!-- The name below is the link for keyboards and screen readers -->
    <router-link :to="profilePath" tabindex="-1" aria-hidden="true">
      <img
        v-if="user.avatar && user.avatar !== brokenUrl"
        :src="user.avatar"
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        class="aspect-square w-full object-cover"
        @error="brokenUrl = user.avatar"
      />
      <span
        v-else
        class="flex aspect-square w-full select-none items-center justify-center text-6xl font-medium text-white"
        :style="{ backgroundColor: colorOf(user.id) }"
      >
        {{ initialOf(user.fullName) }}
      </span>
    </router-link>

    <div class="flex flex-1 flex-col gap-2 p-3">
      <router-link
        :to="profilePath"
        :title="user.fullName"
        class="truncate font-bold text-slate-900 hover:underline"
      >
        {{ user.fullName }}
      </router-link>
      <div class="flex h-5 items-center gap-1.5 text-sm text-slate-500">
        <template v-if="mutualFriendCount">
          <span v-if="mutualFriends.length" class="flex shrink-0 -space-x-1.5">
            <UserAvatar
              v-for="friend in mutualFriends.slice(0, 3)"
              :key="friend.id"
              :user-id="friend.id"
              :name="friend.fullName"
              :avatar="friend.avatar"
              :size="20"
              class="ring-2 ring-white"
            />
          </span>
          <span class="truncate">{{ mutualFriendCount }} bạn chung</span>
        </template>
        <span v-else class="truncate">{{ note }}</span>
      </div>
      <div class="mt-auto flex flex-col gap-2">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import UserAvatar from '@/components/common/UserAvatar.vue'
import type { IUserBrief } from '@/interfaces/users'
import { colorOf, initialOf } from '@/utils/avatar'

const props = withDefaults(
  defineProps<{
    user: IUserBrief
    mutualFriendCount?: number
    // The first 3 are shown
    mutualFriends?: IUserBrief[]
    // Shown when there are no mutual friends
    note?: string
  }>(),
  { mutualFriendCount: 0, mutualFriends: () => [], note: '' },
)

const brokenUrl = ref<string | null>(null)
const profilePath = computed(() => `/profile/${props.user.slug}`)
</script>
