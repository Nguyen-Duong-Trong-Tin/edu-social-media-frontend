<template>
  <ListSection
    title="Đã chặn"
    :is-empty="!items.length"
    empty-text="Bạn chưa chặn ai. Người bị chặn không tìm thấy và không kết bạn được với bạn"
    :is-loading="isLoading"
    :has-failed="hasFailed"
    :has-more="hasMore"
    @retry="reload"
    @load-more="loadMore"
  >
    <ul class="flex flex-col gap-2">
      <li
        v-for="{ user, blockedAt } in items"
        :key="user.id"
        class="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm"
      >
        <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="44" />
        <div class="min-w-0 flex-1">
          <router-link
            :to="`/profile/${user.slug}`"
            class="block truncate font-bold text-slate-900 hover:underline"
          >
            {{ user.fullName }}
          </router-link>
          <span class="text-sm text-slate-500">
            Đã chặn ngày {{ dayjs(blockedAt).format('DD/MM/YYYY') }}
          </span>
        </div>
        <Button
          variant="secondary"
          class="px-4"
          :disabled="busyId === user.id"
          @click="unblock(user.id)"
        >
          Bỏ chặn
        </Button>
      </li>
    </ul>
  </ListSection>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { ref } from 'vue'
import { toast } from 'vue-sonner'

import { getBlockedUsersApi, unblockUserApi } from '@/apis/friends'
import ListSection from '@/components/common/ListSection.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import { usePagedList } from '@/composables/usePagedList'
import type { IBlockedUser } from '@/interfaces/friends'
import { getFriendErrorMessage } from '@/utils/friendError'

const { items, hasMore, isLoading, hasFailed, reload, loadMore, remove } =
  usePagedList<IBlockedUser>({
    load: async (page, size) => (await getBlockedUsersApi({ page, size })).data,
    keyOf: ({ user }) => user.id,
  })
const busyId = ref<number | null>(null)

const unblock = async (userId: number) => {
  busyId.value = userId
  try {
    await unblockUserApi(userId)
    remove(({ user }) => user.id === userId)
  } catch (error) {
    toast.error(getFriendErrorMessage(error))
  } finally {
    busyId.value = null
  }
}
</script>
