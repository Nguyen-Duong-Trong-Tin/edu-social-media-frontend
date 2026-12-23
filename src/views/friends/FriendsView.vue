<template>
  <main
    class="mx-auto flex w-full max-w-[1280px] flex-grow flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:gap-8 md:py-8"
  >
    <nav
      aria-label="Bạn bè"
      class="flex shrink-0 gap-1 overflow-x-auto md:w-60 md:flex-col md:self-start md:overflow-visible md:rounded-2xl md:border md:border-slate-100 md:bg-white md:p-4 md:shadow-sm"
    >
      <h1 class="hidden px-3 pb-3 text-2xl font-extrabold text-slate-900 md:block">Bạn bè</h1>
      <router-link
        v-for="tab in TABS"
        :key="tab.key"
        :to="pathOf(tab.key)"
        :aria-current="tab.key === activeTab ? 'page' : undefined"
        class="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors"
        :class="
          tab.key === activeTab
            ? 'bg-blue-50 text-blue-700'
            : 'text-slate-600 hover:bg-slate-100 md:hover:bg-slate-50'
        "
      >
        <AppIcon :name="tab.icon" :filled="tab.key === activeTab" />
        {{ tab.label }}
      </router-link>
    </nav>

    <div class="min-w-0 flex-1">
      <template v-if="activeTab === 'home'">
        <ReceivedRequests :limit="HOME_REQUESTS">
          <router-link :to="pathOf('requests')" :class="seeAllClass">Xem tất cả</router-link>
        </ReceivedRequests>
        <FriendSuggestions :limit="HOME_SUGGESTIONS">
          <router-link :to="pathOf('suggestions')" :class="seeAllClass">Xem tất cả</router-link>
        </FriendSuggestions>
      </template>
      <ReceivedRequests v-else-if="activeTab === 'requests'" />
      <FriendSuggestions v-else-if="activeTab === 'suggestions'" :limit="ALL_SUGGESTIONS" />
      <AllFriends v-else-if="activeTab === 'all'" />
      <SentRequests v-else-if="activeTab === 'sent'" />
      <BlockedUsers v-else />
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import AppIcon from '@/components/common/AppIcon.vue'

import AllFriends from './components/AllFriends.vue'
import BlockedUsers from './components/BlockedUsers.vue'
import FriendSuggestions from './components/FriendSuggestions.vue'
import ReceivedRequests from './components/ReceivedRequests.vue'
import SentRequests from './components/SentRequests.vue'

const HOME_REQUESTS = 8
const HOME_SUGGESTIONS = 12
const ALL_SUGGESTIONS = 50

const TABS = [
  { key: 'home', label: 'Trang chủ', icon: 'home' },
  { key: 'requests', label: 'Lời mời kết bạn', icon: 'person_add' },
  { key: 'suggestions', label: 'Gợi ý', icon: 'group_add' },
  { key: 'all', label: 'Tất cả bạn bè', icon: 'group' },
  { key: 'sent', label: 'Lời mời đã gửi', icon: 'send' },
  { key: 'blocked', label: 'Đã chặn', icon: 'block' },
]

const seeAllClass = 'text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline'

const route = useRoute()
const activeTab = computed(() => TABS.find(({ key }) => key === route.query.tab)?.key ?? 'home')

const pathOf = (tab: string) => (tab === 'home' ? '/friends' : `/friends?tab=${tab}`)
</script>
