<template>
  <header
    class="sticky top-0 z-40 border-b border-slate-100 bg-white/90 py-3 shadow-[0_2px_15px_rgba(0,0,0,0.02)] backdrop-blur-md"
  >
    <div
      class="mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6"
    >
      <!-- Brand Logo -->
      <router-link
        to="/"
        aria-label="EduSocial"
        class="flex shrink-0 items-center gap-3 transition-opacity hover:opacity-90"
      >
        <span
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20"
        >
          <AppIcon name="school" :size="24" filled />
        </span>
        <span class="hidden text-xl font-bold tracking-tight text-blue-700 sm:inline">
          EduSocial
        </span>
      </router-link>

      <!-- Central Search Bar -->
      <form role="search" class="relative hidden w-full max-w-sm md:block" @submit.prevent="search">
        <AppIcon name="search" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="keyword"
          type="search"
          aria-label="Search people"
          placeholder="Search people by name or email..."
          class="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm font-medium placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
        />
      </form>

      <!-- Right Side Nav Actions -->
      <div class="flex items-center gap-1 sm:gap-3">
        <nav aria-label="Trang chính" class="flex items-center gap-0.5 sm:gap-1">
          <router-link
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            :aria-label="link.count ? `${link.label}, ${link.count} lời mời` : link.label"
            :aria-current="isOpen(link.to) ? 'page' : undefined"
            :title="link.label"
            class="relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold transition-colors xl:px-3"
            :class="[
              isOpen(link.to) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100',
              { 'md:hidden': link.isMobileOnly },
            ]"
          >
            <AppIcon :name="link.icon" :size="22" :filled="isOpen(link.to)" />
            <span class="hidden xl:inline">{{ link.label }}</span>
            <span
              v-if="link.count"
              class="absolute left-6 top-0 min-w-[1.125rem] rounded-full bg-red-500 px-1 text-center text-[11px] font-bold leading-[1.125rem] text-white ring-2 ring-white"
              aria-hidden="true"
            >
              {{ link.count > 99 ? '99+' : link.count }}
            </span>
          </router-link>
        </nav>

        <button
          type="button"
          aria-label="Notifications"
          class="relative hidden h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 sm:flex"
        >
          <AppIcon name="notifications" :size="22" />
          <span
            class="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"
          ></span>
        </button>

        <button
          type="button"
          aria-label="Messages"
          class="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 sm:flex"
        >
          <AppIcon name="forum" :size="22" />
        </button>

        <AccountMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AppIcon from '@/components/common/AppIcon.vue'
import { useFriendRequestCount } from '@/composables/useFriendRequestCount'

import AccountMenu from './AccountMenu.vue'

interface IHeaderLink {
  to: string
  label: string
  icon: string
  count?: number
  isMobileOnly?: boolean
}

const route = useRoute()
const router = useRouter()
const { count: friendRequestCount } = useFriendRequestCount()

const links = computed<IHeaderLink[]>(() => [
  // The search box takes its place on wide screens
  { to: '/search', label: 'Tìm kiếm', icon: 'search', isMobileOnly: true },
  { to: '/friends', label: 'Bạn bè', icon: 'group', count: friendRequestCount.value },
  { to: '/groups', label: 'Nhóm', icon: 'groups' },
  { to: '/meet', label: 'Họp', icon: 'videocam' },
])

const isOpen = (path: string) => route.path === path || route.path.startsWith(`${path}/`)

const keyword = ref('')
watch(
  () => route.fullPath,
  () => {
    keyword.value = route.path === '/search' ? String(route.query.q ?? '') : ''
  },
  { immediate: true },
)

const search = () => {
  const q = keyword.value.trim()
  if (q) router.push({ path: '/search', query: { q } })
}
</script>
