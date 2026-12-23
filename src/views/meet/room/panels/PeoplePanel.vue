<template>
  <div class="flex flex-col gap-4 px-4 pb-5">
    <Button class="self-start rounded-full px-4" @click="dialog = 'invite'">
      <UserPlus />
      Thêm người
    </Button>
    <SearchInput v-model="keyword" label="Tìm người" />

    <WaitingList />

    <section>
      <h3 class="text-sm font-medium text-muted-foreground">
        Trong cuộc họp ({{ participants.length }})
      </h3>
      <div v-if="canModerate" class="mt-2 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" class="rounded-full px-3" @click="silenceAll">
          Tắt tiếng tất cả
        </Button>
        <Button
          v-if="raisedHands.length"
          variant="outline"
          size="sm"
          class="rounded-full px-3"
          @click="tryMeetingAction(() => lowerAllHandsApi(code))"
        >
          Hạ tay tất cả
        </Button>
      </div>
      <ul class="mt-2">
        <PersonRow v-for="person in people" :key="person.identity" :participant="person" />
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { UserPlus } from '@lucide/vue'
import type { Participant } from 'livekit-client'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

import { lowerAllHandsApi, muteAllApi } from '@/apis/meetings'
import SearchInput from '@/components/common/SearchInput.vue'
import { Button } from '@/components/ui/button'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import { useParticipants } from '../composables/useParticipants'
import { useRaisedHands } from '../composables/useRaisedHands'
import PersonRow from './PersonRow.vue'
import WaitingList from './WaitingList.vue'

const { code, dialog } = useMeetingUi()
const { canModerate } = useMyRole()
const participants = useParticipants()
const raisedHands = useRaisedHands()
const keyword = ref('')

const nameOf = ({ name, identity }: Participant) => name || identity

const rankOf = ({ identity }: Participant) => {
  const rank = raisedHands.value.indexOf(identity)
  return rank < 0 ? Infinity : rank
}

// "Đặng Tú" is found with "dang tu" too
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()

// Raised hands first, then me, then the others by name
const people = computed(() =>
  participants.value
    .filter((person) => normalize(nameOf(person)).includes(normalize(keyword.value)))
    .sort((a, b) => {
      const [rankA, rankB] = [rankOf(a), rankOf(b)]
      if (rankA !== rankB) return rankA - rankB
      if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1
      return nameOf(a).localeCompare(nameOf(b), 'vi')
    }),
)

const silenceAll = async () => {
  if (await tryMeetingAction(() => muteAllApi(code))) toast.success('Đã tắt tiếng mọi người')
}
</script>
