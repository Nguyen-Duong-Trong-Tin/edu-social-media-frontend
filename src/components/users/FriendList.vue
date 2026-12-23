<template>
  <SearchInput v-if="kind === 'all'" v-model="keyword" label="Tìm bạn bè" class="m-0.5 mb-3" />

  <ul class="flex flex-col gap-1">
    <li v-for="{ user, mutualFriendCount } in items" :key="user.id">
      <router-link
        :to="`/profile/${user.slug}`"
        class="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-100"
        @click="emit('leave')"
      >
        <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="40" />
        <span class="min-w-0">
          <span class="block truncate font-semibold text-slate-900">{{ user.fullName }}</span>
          <span v-if="mutualFriendCount" class="text-sm text-slate-500">
            {{ mutualFriendCount }} bạn chung
          </span>
        </span>
      </router-link>
    </li>
  </ul>

  <LoadingSpinner v-if="isLoading" class="py-6" />
  <LoadError v-else-if="hasFailed" @retry="reload" />
  <EmptyState
    v-else-if="!items.length"
    :text="keyword ? 'Không tìm thấy ai' : 'Chưa có bạn bè nào'"
  />
  <div v-else-if="hasMore" class="py-3 text-center">
    <Button variant="outline" class="px-4" @click="loadMore">Xem thêm</Button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { getFriendsApi, getMutualFriendsApi } from '@/apis/friends'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadError from '@/components/common/LoadError.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import SearchInput from '@/components/common/SearchInput.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import { usePagedList } from '@/composables/usePagedList'
import type { IUserBrief } from '@/interfaces/users'

interface IListItem {
  user: IUserBrief
  mutualFriendCount: number
}

const props = defineProps<{ userId: number; kind: 'all' | 'mutual' }>()
// To someone's profile
const emit = defineEmits<{ leave: [] }>()

const keyword = ref('')
const { items, hasMore, isLoading, hasFailed, reload, loadMore } = usePagedList<IListItem>({
  load: async (page, size) => {
    const { userId } = props
    if (props.kind === 'all') {
      return (await getFriendsApi({ userId, keyword: keyword.value, page, size })).data
    }
    const { data } = await getMutualFriendsApi(userId, { page, size })
    return { ...data, items: data.items.map((user) => ({ user, mutualFriendCount: 0 })) }
  },
  keyOf: ({ user }) => user.id,
})
watch(keyword, reload)
</script>
