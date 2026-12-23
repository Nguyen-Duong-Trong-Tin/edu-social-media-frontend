<template>
  <ActionMenu :actions="actions">
    <button
      type="button"
      :aria-label="currentUser ? `Tài khoản của ${currentUser.fullName}` : 'Tài khoản'"
      class="flex shrink-0 items-center gap-2 rounded-full border border-slate-100 p-1 transition-colors hover:bg-slate-50"
    >
      <UserAvatar
        v-if="currentUser"
        :user-id="currentUser.id"
        :name="currentUser.fullName"
        :avatar="currentUser.avatar"
      />
      <AppIcon v-else name="account_circle" :size="32" class="text-slate-400" />
      <span class="hidden max-w-36 truncate pr-1 text-sm font-semibold text-slate-700 lg:inline">{{
        currentUser?.fullName
      }}</span>
      <AppIcon name="expand_more" :size="18" class="hidden text-slate-400 sm:inline-block" />
    </button>
  </ActionMenu>
  <ChangePasswordDialog v-model:open="isChangingPassword" />
</template>

<script setup lang="ts">
import { KeyRound, LogOut, Settings, User } from '@lucide/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import ActionMenu from '@/components/common/ActionMenu.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { useAuth } from '@/composables/useAuth'
import type { IMenuAction } from '@/interfaces/ui'

import ChangePasswordDialog from './ChangePasswordDialog.vue'

const router = useRouter()
const { currentUser, logout } = useAuth()
const isChangingPassword = ref(false)

const handleLogout = async () => {
  await logout()
  toast.success('Successfully logged out!')
  router.push('/login')
}

const actions: IMenuAction[] = [
  { label: 'My Profile', icon: User, onSelect: () => router.push('/profile') },
  {
    label: 'Đổi mật khẩu',
    icon: KeyRound,
    onSelect: () => {
      isChangingPassword.value = true
    },
  },
  { label: 'Settings', icon: Settings, onSelect: () => {} },
  {
    label: 'Log Out',
    icon: LogOut,
    isDangerous: true,
    isSeparated: true,
    onSelect: handleLogout,
  },
]
</script>
