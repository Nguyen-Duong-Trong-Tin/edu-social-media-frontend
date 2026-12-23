<template>
  <li class="rounded-xl bg-muted p-3" :class="{ 'opacity-60': question.hidden }">
    <div class="flex items-baseline gap-2">
      <span class="truncate font-medium">{{ isMine ? 'Bạn' : question.fullName }}</span>
      <span class="shrink-0 text-xs text-muted-foreground">
        {{ dayjs(question.createdAt).format('HH:mm') }}{{ question.hidden ? ' · Đã ẩn' : '' }}
      </span>
    </div>
    <p class="mb-2 mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
      <LinkedText :text="question.content" />
    </p>
    <div class="flex items-center gap-1">
      <Button
        variant="ghost"
        size="xs"
        aria-label="Bình chọn cho câu hỏi"
        :aria-pressed="!!question.upvotedByMe"
        class="mr-auto"
        :class="{ 'text-primary hover:text-primary': question.upvotedByMe }"
        :disabled="isBusy"
        @click="run(() => toggleUpvote(question.id))"
      >
        <ThumbsUp :class="{ 'fill-current': question.upvotedByMe }" />
        {{ question.upvoteCount }}
      </Button>
      <Button
        v-for="{ label, icon, action } in actions"
        :key="label"
        variant="ghost"
        size="icon-xs"
        :aria-label="label"
        :title="label"
        :disabled="isBusy"
        @click="run(action)"
      >
        <component :is="icon" />
      </Button>
    </div>
  </li>
</template>

<script setup lang="ts">
import { Check, Eye, EyeOff, ThumbsUp, Trash2, Undo2 } from '@lucide/vue'
import dayjs from 'dayjs'
import { computed, ref } from 'vue'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/composables/useAuth'
import type { IMeetingQuestion } from '@/interfaces/meetings'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useActivities } from '../composables/useActivities'
import { useMyRole } from '../composables/useMyRole'
import LinkedText from '../LinkedText.vue'

const props = defineProps<{ question: IMeetingQuestion }>()

const { currentUser } = useAuth()
const { canModerate } = useMyRole()
const { toggleUpvote, setAnswered, setHidden, removeQuestion } = useActivities()
const isBusy = ref(false)
const isMine = computed(() => props.question.userId === currentUser.value?.id)

const actions = computed(() => {
  const { id, answered, hidden } = props.question
  const list = []
  if (canModerate.value) {
    list.push(
      {
        label: answered ? 'Chưa trả lời' : 'Đã trả lời',
        icon: answered ? Undo2 : Check,
        action: () => setAnswered(id, !answered),
      },
      {
        label: hidden ? 'Hiện lại' : 'Ẩn',
        icon: hidden ? Eye : EyeOff,
        action: () => setHidden(id, !hidden),
      },
    )
  }
  if (isMine.value || canModerate.value) {
    list.push({ label: 'Xoá', icon: Trash2, action: () => removeQuestion(id) })
  }
  return list
})

const run = async (action: () => Promise<void>) => {
  isBusy.value = true
  await tryMeetingAction(action)
  isBusy.value = false
}
</script>
