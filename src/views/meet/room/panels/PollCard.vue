<template>
  <article :aria-label="poll.question" class="flex flex-col gap-3 rounded-xl bg-muted p-4 text-sm">
    <h3 class="text-base font-medium [overflow-wrap:anywhere]">{{ poll.question }}</h3>
    <div role="radiogroup" :aria-label="poll.question" class="flex flex-col gap-3">
      <div v-for="{ id, label, count } in poll.options" :key="id">
        <label class="flex items-start gap-2.5" :class="{ 'cursor-pointer': canVote }">
          <input
            type="radio"
            :name="`poll-${poll.id}`"
            :checked="id === (chosenId ?? poll.myOptionId)"
            :disabled="!canVote"
            class="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            @change="choose(id)"
          />
          <span class="min-w-0 [overflow-wrap:anywhere]">{{ label }}</span>
        </label>
        <div
          v-if="count !== null"
          class="mt-1 flex items-center gap-2 pl-6 text-xs text-foreground/80"
        >
          <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
            <span
              class="block h-full rounded-full bg-primary transition-[width]"
              :style="{ width: `${getPercent(count)}%` }"
            />
          </span>
          <span class="shrink-0 tabular-nums">{{ getPercent(count) }}% ({{ count }})</span>
        </div>
      </div>
    </div>
    <p class="text-xs text-muted-foreground">{{ summary }}</p>
    <div v-if="canModerate" class="flex justify-end gap-2">
      <Button
        v-if="isOpen"
        variant="outline"
        size="sm"
        @click="tryMeetingAction(() => closePoll(poll.id), 'Không đóng được bình chọn')"
      >
        Đóng
      </Button>
      <Button variant="destructive" size="sm" @click="isDeleting = true">Xoá</Button>
      <ConfirmDialog
        v-model:open="isDeleting"
        title="Xoá bình chọn này?"
        confirm-text="Xoá"
        dangerous
        :action="() => tryMeetingAction(() => removePoll(poll.id), 'Không xoá được bình chọn')"
      />
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import type { IMeetingPoll } from '@/interfaces/meetings'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useActivities } from '../composables/useActivities'
import { useMyRole } from '../composables/useMyRole'

const props = defineProps<{ poll: IMeetingPoll }>()

const { canModerate } = useMyRole()
const { vote, closePoll, removePoll } = useActivities()
// Shown as chosen while the vote is on its way
const chosenId = ref<number | null>(null)
const isDeleting = ref(false)

const isOpen = computed(() => props.poll.status === 'OPEN')
const canVote = computed(() => isOpen.value && chosenId.value === null)

const getPercent = (count: number) =>
  props.poll.totalVotes ? Math.round((count / props.poll.totalVotes) * 100) : 0

const summary = computed(() => {
  const { totalVotes, showResults } = props.poll
  const parts = [`${totalVotes} người đã bình chọn`]
  if (!isOpen.value) {
    parts.push('Đã đóng')
  } else if (!showResults) {
    parts.push(
      canModerate.value ? 'Kết quả đang ẩn với người tham gia' : 'Kết quả hiện khi bình chọn đóng',
    )
  }
  return parts.join(' · ')
})

const choose = async (optionId: number) => {
  chosenId.value = optionId
  await tryMeetingAction(() => vote(props.poll.id, optionId), 'Không gửi được bình chọn')
  chosenId.value = null
}
</script>
