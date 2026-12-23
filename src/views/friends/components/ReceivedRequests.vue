<template>
  <ListSection
    title="Lời mời kết bạn"
    :is-empty="!shownItems.length"
    empty-text="Khi có người gửi lời mời, bạn sẽ thấy ở đây"
    :is-loading="isLoading"
    :has-failed="hasFailed"
    :has-more="!limit && hasMore"
    @retry="reload"
    @load-more="loadMore"
  >
    <template #extra><slot v-if="items.length" /></template>
    <CardGrid>
      <UserCard
        v-for="request in shownItems"
        :key="request.id"
        :user="request.user"
        :mutual-friend-count="request.mutualFriendCount"
      >
        <template #actions>
          <Button :disabled="busyId === request.id" @click="answer(request, true)">Xác nhận</Button>
          <Button
            variant="secondary"
            :disabled="busyId === request.id"
            @click="answer(request, false)"
          >
            Xoá
          </Button>
        </template>
      </UserCard>
    </CardGrid>
  </ListSection>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

import { getReceivedRequestsApi } from '@/apis/friends'
import ListSection from '@/components/common/ListSection.vue'
import { Button } from '@/components/ui/button'
import UserCard from '@/components/users/UserCard.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useReconnect, useSocialEvent } from '@/composables/useRealtime'
import { useRelationshipChange } from '@/composables/useRelationshipChange'
import type { IFriendRequest } from '@/interfaces/friends'
import { answerFriendRequest } from '@/utils/friendRequest'
import { getFriendErrorCode, getFriendErrorMessage } from '@/utils/friendError'

import CardGrid from './CardGrid.vue'

// With a limit only the first ones are shown, without "show more". The slot is next to the title
const props = defineProps<{ limit?: number }>()

const { items, hasMore, isLoading, hasFailed, reload, loadMore, remove, prepend } =
  usePagedList<IFriendRequest>({
    load: async (page, size) => (await getReceivedRequestsApi({ page, size })).data,
    keyOf: ({ id }) => id,
    size: props.limit,
  })
const shownItems = computed(() => items.value.slice(0, props.limit))
const busyId = ref<number | null>(null)

useSocialEvent(['FRIEND_REQUEST_RECEIVED', 'FRIEND_REQUEST_CANCELED'], (event) => {
  if (event.type === 'FRIEND_REQUEST_RECEIVED') prepend(event.data.request)
  else remove(({ id }) => id === event.data.requestId)
})
useReconnect(reload)

// Also answered from elsewhere on the page
useRelationshipChange(({ userId, status }) => {
  if (status !== 'REQUEST_RECEIVED') remove(({ user }) => user.id === userId)
})

const answer = async (request: IFriendRequest, accept: boolean) => {
  busyId.value = request.id
  try {
    await answerFriendRequest(request, accept)
    remove(({ id }) => id === request.id)
  } catch (error) {
    toast.error(getFriendErrorMessage(error))
    if (getFriendErrorCode(error) === 'REQUEST_NOT_PENDING') {
      remove(({ id }) => id === request.id)
    }
  } finally {
    busyId.value = null
  }
}
</script>
