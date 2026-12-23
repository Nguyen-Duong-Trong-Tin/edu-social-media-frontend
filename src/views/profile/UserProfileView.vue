<template>
  <PageMessage
    v-if="error === 'missing'"
    title="Trang này không khả dụng"
    text="Liên kết có thể đã hỏng, hoặc trang đã bị gỡ."
  >
    <Button as-child class="px-4"><router-link to="/">Về trang chủ</router-link></Button>
  </PageMessage>
  <!-- A failed refresh keeps what is on the screen -->
  <PageMessage
    v-else-if="!profile && error"
    title="Không tải được trang cá nhân"
    :icon="CloudAlert"
  >
    <Button variant="outline" class="px-4" @click="load">Thử lại</Button>
  </PageMessage>
  <LoadingSpinner v-else-if="!profile" class="py-20" :size="40" />

  <main v-else class="flex flex-grow flex-col bg-[#f0f2f5]">
    <div class="border-b border-slate-200 bg-white shadow-sm">
      <div class="mx-auto w-full max-w-[1095px]">
        <div
          class="h-[180px] overflow-hidden rounded-b-xl bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 md:h-[350px]"
        >
          <img
            v-if="profile.coverPhoto"
            :src="profile.coverPhoto"
            alt=""
            referrerpolicy="no-referrer"
            class="h-full w-full object-cover"
          />
        </div>

        <div
          class="relative flex flex-col items-center justify-between gap-6 px-4 pb-6 sm:px-8 md:flex-row md:items-end"
        >
          <div
            class="flex min-w-0 max-w-full flex-col items-center gap-4 text-center md:flex-row md:items-end md:gap-6 md:text-left"
          >
            <UserAvatar
              :user-id="profile.id"
              :name="profile.fullName"
              :avatar="profile.avatar"
              :size="160"
              class="z-10 -mt-20 border-4 border-white bg-white shadow-lg md:-mt-24"
            />
            <div class="min-w-0 max-w-full space-y-1 md:pb-2">
              <h1
                class="text-3xl font-extrabold tracking-tight text-slate-900 [overflow-wrap:anywhere]"
              >
                {{ profile.fullName }}
              </h1>
              <p class="text-sm font-semibold text-slate-500">
                <template v-if="isBlocked">Bạn đã chặn {{ profile.fullName }}</template>
                <template v-else>
                  {{ profile.friendCount }} người bạn · {{ profile.mutualFriendCount }} bạn chung
                </template>
              </p>
              <div
                v-if="!isBlocked && friends?.length"
                class="flex justify-center -space-x-2 py-1 md:justify-start"
              >
                <UserAvatar
                  v-for="{ user } in friends.slice(0, 4)"
                  :key="user.id"
                  :user-id="user.id"
                  :name="user.fullName"
                  :avatar="user.avatar"
                  :size="32"
                  class="ring-2 ring-white"
                />
              </div>
            </div>
          </div>
          <FriendshipButton
            :user-id="profile.id"
            :name="profile.fullName"
            :avatar="profile.avatar"
            :relationship="profile.relationship"
            class="shrink-0 md:pb-2"
            @change="load"
          />
        </div>
      </div>
    </div>

    <div
      v-if="!isBlocked"
      class="mx-auto grid w-full max-w-[1095px] grid-cols-1 items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-5"
    >
      <section
        aria-label="Giới thiệu"
        class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2"
      >
        <h2 class="text-xl font-extrabold text-slate-900">Giới thiệu</h2>
        <p
          v-if="profile.bio"
          class="whitespace-pre-line text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]"
        >
          {{ profile.bio }}
        </p>
        <p class="flex items-center gap-3 text-sm text-slate-700">
          <AppIcon name="schedule" class="text-slate-400" />
          Tham gia tháng {{ dayjs(profile.createdAt).format('M/YYYY') }}
        </p>
      </section>
      <FriendsSection
        :profile="profile"
        :friends="friends"
        :has-failed="hasFriendsFailed"
        class="lg:col-span-3"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import { CloudAlert } from '@lucide/vue'
import dayjs from 'dayjs'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AppIcon from '@/components/common/AppIcon.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import PageMessage from '@/components/common/PageMessage.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import FriendsSection from '@/components/users/FriendsSection.vue'
import FriendshipButton from '@/components/users/FriendshipButton.vue'
import { useAuth } from '@/composables/useAuth'
import { useFriendsPreview } from '@/composables/useFriendsPreview'
import { useUserProfile } from '@/composables/useUserProfile'

const route = useRoute()
const router = useRouter()
const { currentUser } = useAuth()

const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : undefined))
const { profile, error, load } = useUserProfile(() => slug.value)
const { friends, hasFailed: hasFriendsFailed } = useFriendsPreview(() => profile.value)
const isBlocked = computed(() => profile.value?.relationship.status === 'BLOCKED')

// The current user edits their own profile on another page
watch(
  () => !!slug.value && currentUser.value?.slug === slug.value,
  (isMine) => {
    if (isMine) router.replace('/profile')
  },
  { immediate: true },
)
</script>
