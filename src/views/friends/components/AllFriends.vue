<template>
  <ListSection
    title="Tất cả bạn bè"
    :is-empty="!items.length"
    :empty-text="
      keyword
        ? `Không có bạn bè nào tên &quot;${keyword}&quot;`
        : 'Bạn chưa có bạn bè nào. Hãy xem mục Gợi ý để tìm người quen'
    "
    :is-loading="isLoading"
    :has-failed="hasFailed"
    :has-more="hasMore"
    @retry="reload"
    @load-more="loadMore"
  >
    <template #extra>
      <SearchInput v-model="keyword" label="Tìm bạn bè" class="w-full sm:w-64" />
    </template>
    <CardGrid>
      <UserCard
        v-for="{ user, mutualFriendCount, relationship } in items"
        :key="user.id"
        :user="user"
        :mutual-friend-count="mutualFriendCount"
      >
        <template #actions>
          <FriendshipButton
            :user-id="user.id"
            :name="user.fullName"
            :avatar="user.avatar"
            :relationship="relationship"
            @change="$event.status !== 'FRIENDS' && remove((friend) => friend.user.id === user.id)"
          />
          <!-- On the wrapper: a disabled button shows no tooltip -->
          <span title="Sắp có" class="flex">
            <Button variant="secondary" disabled class="flex-1">
              <MessageCircle /> Nhắn tin
            </Button>
          </span>
        </template>
      </UserCard>
    </CardGrid>
  </ListSection>
</template>

<script setup lang="ts">
import { MessageCircle } from '@lucide/vue'
import { ref, watch } from 'vue'

import { getFriendsApi } from '@/apis/friends'
import ListSection from '@/components/common/ListSection.vue'
import SearchInput from '@/components/common/SearchInput.vue'
import { Button } from '@/components/ui/button'
import FriendshipButton from '@/components/users/FriendshipButton.vue'
import UserCard from '@/components/users/UserCard.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useReconnect, useSocialEvent } from '@/composables/useRealtime'
import type { IFriend, IRelationship } from '@/interfaces/friends'

import CardGrid from './CardGrid.vue'

interface IFriendItem extends IFriend {
  relationship: IRelationship
}

const toItem = (friend: IFriend): IFriendItem => ({
  ...friend,
  relationship: {
    userId: friend.user.id,
    status: 'FRIENDS',
    requestId: null,
    mutualFriendCount: friend.mutualFriendCount,
    friendCount: 0,
  },
})

const keyword = ref('')
const { items, hasMore, isLoading, hasFailed, reload, loadMore, remove } =
  usePagedList<IFriendItem>({
    load: async (page, size) => {
      const { data } = await getFriendsApi({ keyword: keyword.value, page, size })
      return { ...data, items: data.items.map(toItem) }
    },
    keyOf: ({ user }) => user.id,
  })

watch(keyword, reload)
useSocialEvent('FRIEND_REQUEST_ACCEPTED', reload)
useReconnect(reload)
</script>
