<template>
  <ListSection
    title="Những người bạn có thể biết"
    :is-empty="!items.length"
    empty-text="Chưa có gợi ý nào. Hãy tham gia nhóm hoặc kết bạn thêm để có gợi ý"
    :is-loading="isLoading"
    :has-failed="hasFailed"
    @retry="load"
  >
    <template #extra><slot v-if="items.length" /></template>
    <CardGrid>
      <UserCard
        v-for="item in items"
        :key="item.user.id"
        :user="item.user"
        :mutual-friend-count="item.mutualFriendCount"
        :mutual-friends="item.mutualFriendsPreview"
        :note="item.commonGroupCount ? `${item.commonGroupCount} nhóm chung` : 'Thành viên mới'"
      >
        <template #actions>
          <FriendshipButton
            :user-id="item.user.id"
            :name="item.user.fullName"
            :avatar="item.user.avatar"
            :relationship="item.relationship"
            @change="$event.status === 'BLOCKED' && remove(item.user.id)"
          />
          <Button variant="secondary" @click="dismiss(item)">Gỡ</Button>
        </template>
      </UserCard>
    </CardGrid>
  </ListSection>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { toast } from 'vue-sonner'

import { dismissSuggestionApi, getSuggestionsApi } from '@/apis/friends'
import ListSection from '@/components/common/ListSection.vue'
import { Button } from '@/components/ui/button'
import FriendshipButton from '@/components/users/FriendshipButton.vue'
import UserCard from '@/components/users/UserCard.vue'
import type { IFriendSuggestion, IRelationship } from '@/interfaces/friends'
import { getFriendErrorMessage } from '@/utils/friendError'

import CardGrid from './CardGrid.vue'

interface ISuggestionItem extends IFriendSuggestion {
  relationship: IRelationship
}

// The slot is next to the title
const props = defineProps<{ limit: number }>()

const items = shallowRef<ISuggestionItem[]>([])
const isLoading = ref(true)
const hasFailed = ref(false)

const load = async () => {
  isLoading.value = true
  hasFailed.value = false
  try {
    const { data } = await getSuggestionsApi(props.limit)
    items.value = data.map((suggestion) => ({
      ...suggestion,
      relationship: {
        userId: suggestion.user.id,
        // Friends, pending requests and blocked people are never suggested
        status: 'NONE',
        requestId: null,
        mutualFriendCount: suggestion.mutualFriendCount,
        friendCount: 0,
      },
    }))
  } catch {
    hasFailed.value = true
  } finally {
    isLoading.value = false
  }
}
load()

const remove = (userId: number) => {
  items.value = items.value.filter(({ user }) => user.id !== userId)
}

const dismiss = async (item: ISuggestionItem) => {
  remove(item.user.id)
  try {
    await dismissSuggestionApi(item.user.id)
  } catch (error) {
    items.value = [item, ...items.value]
    toast.error(getFriendErrorMessage(error))
  }
}
</script>
