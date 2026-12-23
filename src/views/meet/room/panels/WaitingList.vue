<template>
  <section v-if="requests.length" aria-label="Đang chờ" class="rounded-xl bg-muted p-3 text-sm">
    <div class="flex items-center justify-between">
      <h3 class="font-medium">Đang chờ ({{ requests.length }})</h3>
      <Button v-if="requests.length > 1" variant="link" size="sm" @click="approveAll">
        Cho phép tất cả
      </Button>
    </div>
    <ul class="mt-2 flex flex-col gap-3">
      <li
        v-for="person in requests"
        :key="`${person.userId}/${person.guestRequestId}`"
        class="flex items-center gap-2"
      >
        <UserAvatar :user-id="person.userId ?? 0" :name="person.fullName" :avatar="person.avatar" />
        <span class="flex min-w-0 flex-1 items-center gap-1.5">
          <span class="truncate">{{ person.fullName }}</span>
          <GuestTag v-if="person.guestRequestId !== null" />
        </span>
        <Button variant="outline" size="sm" @click="deny(person)">Từ chối</Button>
        <Button size="sm" @click="approve(person)">Cho phép</Button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'

import { useJoinRequests } from '../composables/useJoinRequests'
import GuestTag from '../GuestTag.vue'

const { requests, approve, deny, approveAll } = useJoinRequests()
</script>
