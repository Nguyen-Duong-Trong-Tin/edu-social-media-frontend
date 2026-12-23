<template>
  <main class="mx-auto w-full max-w-[768px] flex-grow px-4 py-6 sm:px-6 md:py-8">
    <!-- The header has a search box on wide screens only -->
    <SearchInput v-model="keyword" label="Tìm người" class="mb-6 md:hidden" />

    <section
      aria-label="Mọi người"
      class="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
    >
      <h1 class="text-xl font-extrabold text-slate-900">Mọi người</h1>
      <p class="mb-4 text-sm text-slate-500">Tìm theo tên hoặc email đầy đủ</p>

      <p v-if="message" role="status" class="text-sm text-slate-500">{{ message }}</p>
      <ul v-if="people.length" aria-label="Người tìm thấy" class="flex flex-col gap-3">
        <li
          v-for="{ user, relationship } in people"
          :key="user.id"
          class="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3"
        >
          <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="52" />
          <div class="min-w-32 flex-1">
            <router-link
              :to="`/profile/${user.slug}`"
              class="block truncate font-bold text-slate-900 hover:underline"
            >
              {{ user.fullName }}
            </router-link>
            <span v-if="relationship.mutualFriendCount" class="text-sm text-slate-500">
              {{ relationship.mutualFriendCount }} bạn chung
            </span>
          </div>
          <FriendshipButton
            :user-id="user.id"
            :name="user.fullName"
            :avatar="user.avatar"
            :relationship="relationship"
            @change="showRelationship"
          />
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getRelationshipsApi } from '@/apis/friends'
import { searchUsersApi } from '@/apis/users'
import SearchInput from '@/components/common/SearchInput.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import FriendshipButton from '@/components/users/FriendshipButton.vue'
import type { IRelationship } from '@/interfaces/friends'
import type { IUserBrief } from '@/interfaces/users'

interface IFoundUser {
  user: IUserBrief
  relationship: IRelationship
}

const MIN_LENGTH = 2
const MAX_RESULTS = 20

const route = useRoute()
const router = useRouter()

const query = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const keyword = computed({
  get: () => query.value,
  set: (q) => router.replace({ path: '/search', query: q ? { q } : {} }),
})

const people = shallowRef<IFoundUser[]>([])
const status = ref<'loading' | 'done' | 'failed'>('done')

const message = computed(() => {
  if (query.value.length < MIN_LENGTH) return `Nhập ít nhất ${MIN_LENGTH} ký tự để tìm người.`
  if (status.value === 'loading') return 'Đang tìm…'
  if (status.value === 'failed') return 'Không tìm được. Hãy thử lại.'
  return people.value.length ? '' : 'Không tìm thấy ai.'
})

const findPeople = async (q: string): Promise<IFoundUser[]> => {
  const { data: users } = await searchUsersApi(q, MAX_RESULTS)
  if (!users.length) return []
  const { data: relationships } = await getRelationshipsApi(users.map(({ id }) => id))
  const byUserId = new Map(relationships.map((item) => [item.userId, item]))
  return users.flatMap((user) => {
    const relationship = byUserId.get(user.id)
    return relationship ? [{ user, relationship }] : []
  })
}

watch(
  query,
  async (q, _, onCleanup) => {
    people.value = []
    status.value = 'done'
    if (q.length < MIN_LENGTH) return

    let isOutdated = false
    onCleanup(() => {
      isOutdated = true
    })
    status.value = 'loading'
    try {
      const found = await findPeople(q)
      if (isOutdated) return
      people.value = found
      status.value = 'done'
    } catch {
      if (!isOutdated) status.value = 'failed'
    }
  },
  { immediate: true },
)

const showRelationship = (relationship: IRelationship) => {
  people.value = people.value.map((item) =>
    item.user.id === relationship.userId ? { ...item, relationship } : item,
  )
}
</script>
