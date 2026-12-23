<template>
  <ListSection
    title="Lời mời đã gửi"
    :is-empty="!items.length"
    empty-text="Lời mời bạn gửi sẽ ở đây cho đến khi được trả lời"
    :is-loading="isLoading"
    :has-failed="hasFailed"
    :has-more="hasMore"
    @retry="reload"
    @load-more="loadMore"
  >
    <CardGrid>
      <UserCard
        v-for="{ id, user, mutualFriendCount } in items"
        :key="id"
        :user="user"
        :mutual-friend-count="mutualFriendCount"
      >
        <template #actions>
          <Button variant="secondary" :disabled="busyId === id" @click="cancel(id)">
            Huỷ lời mời
          </Button>
        </template>
      </UserCard>
    </CardGrid>
  </ListSection>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

import { cancelFriendRequestApi, getSentRequestsApi } from '@/apis/friends'
import ListSection from '@/components/common/ListSection.vue'
import { Button } from '@/components/ui/button'
import UserCard from '@/components/users/UserCard.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useSocialEvent } from '@/composables/useRealtime'
import type { IFriendRequest } from '@/interfaces/friends'
import { getFriendErrorCode, getFriendErrorMessage } from '@/utils/friendError'

import CardGrid from './CardGrid.vue'

const { items, hasMore, isLoading, hasFailed, reload, loadMore, remove } =
  usePagedList<IFriendRequest>({
    load: async (page, size) => (await getSentRequestsApi({ page, size })).data,
    keyOf: ({ id }) => id,
  })
const busyId = ref<number | null>(null)

useSocialEvent('FRIEND_REQUEST_ACCEPTED', ({ data }) =>
  remove(({ user }) => user.id === data.user.id),
)

const cancel = async (id: number) => {
  busyId.value = id
  try {
    await cancelFriendRequestApi(id)
    remove((request) => request.id === id)
  } catch (error) {
    toast.error(getFriendErrorMessage(error))
    if (getFriendErrorCode(error) === 'REQUEST_NOT_PENDING') {
      remove((request) => request.id === id)
    }
  } finally {
    busyId.value = null
  }
}
</script>
