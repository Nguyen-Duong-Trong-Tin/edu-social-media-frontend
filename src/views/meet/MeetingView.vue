<template>
  <MessageScreen
    v-if="!code"
    title="Không tìm thấy cuộc họp"
    description="Hãy kiểm tra lại mã hoặc đường liên kết"
  >
    <HomeButton />
  </MessageScreen>
  <!-- The key starts over when the user goes from one meeting to another -->
  <UserMeeting v-else-if="isLoggedIn" :key="code" :code="code" />
  <GuestMeeting v-else :key="code" :code="code" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { normalizeMeetingCode } from '@/utils/meetingCode'
import { getAccessToken } from '@/utils/session'

import GuestMeeting from './components/GuestMeeting.vue'
import HomeButton from './components/HomeButton.vue'
import MessageScreen from './components/MessageScreen.vue'
import UserMeeting from './components/UserMeeting.vue'

const route = useRoute()

const code = computed(() => normalizeMeetingCode(String(route.params.code)))
// Logging in or out goes through another page
const isLoggedIn = !!getAccessToken()
</script>
